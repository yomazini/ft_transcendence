import { ActivityService } from 'src/activity/activity.service';
import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { authenticator } from 'otplib';
import { PrismaService } from 'src/prisma/prisma.service';
import * as QRCode from 'qrcode';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomInt } from 'crypto';
import { TokenDenylist } from '../token-denylist.service';
import { MailService } from '../../mail/mail.service';

const MAX_2FA_ATTEMPTS = 5;
const RECOVERY_CODE_COUNT = 8;
const RECOVERY_CODE_LENGTH = 10;
const RECOVERY_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

@Injectable()
export class TwoFactorService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly jwt: JwtService,
		private readonly denylist: TokenDenylist,
		private readonly mail: MailService,
		private readonly activity: ActivityService,
	) {}

	async setup(userId: string) {

		const user = await this.prisma.user.findUnique({
			where: { id: userId },
			select: { email: true, is_2fa_enabled: true }
		})

		if (!user) { throw new NotFoundException()  }
		if (user.is_2fa_enabled) { throw new BadRequestException('Disable 2FA first') }

		const secret = authenticator.generateSecret();
		await this.prisma.user.update({
			where: { id: userId },
			data: { two_factor_secret: secret },
		});

		const otpauth_url = authenticator.keyuri(user.email, 'RedditLens', secret);

		const qrcode = await QRCode.toDataURL(otpauth_url);

		return { qr_code: qrcode, otpauth_url }
	}

	async enable(userId: string, code: string) {

		const user = await this.prisma.user.findUnique({
			where: { id: userId },
			select: { two_factor_secret: true, is_2fa_enabled: true }
		})

		if (!user) { throw new NotFoundException()  }
		if (user.is_2fa_enabled) { throw new BadRequestException('2FA is already enabled')  }
		if (!user.two_factor_secret) { throw new BadRequestException('Run 2FA setup first')  }

		const valid = authenticator.check(code, user.two_factor_secret);
		if (!valid) { throw new UnauthorizedException('Invalid code')  }

		const recovery_codes = this.generateRecoveryCodes();
		await this.prisma.$transaction([
			this.prisma.user.update({
				where: { id: userId },
				data: { is_2fa_enabled: true },
			}),
			this.prisma.recoveryCode.deleteMany({ where: { user_id: userId } }),
			this.prisma.recoveryCode.createMany({
				data: recovery_codes.map((c) => ({ user_id: userId, code_hash: this.hashRecoveryCode(c) })),
			}),
		]);

		await this.activity.recordForUser(userId, '2fa_enabled');
		return { enabled: true, recovery_codes };
	}

	async disable(userId: string, code: string) {
		const user = await this.prisma.user.findUnique({
			where: { id: userId },
			select: { two_factor_secret: true, is_2fa_enabled: true }
		});
		if (!user) { throw new NotFoundException()  }
		if (!user.is_2fa_enabled) { throw new BadRequestException('2FA is already disabled')  }
		if (!user.two_factor_secret) { throw new BadRequestException('No 2FA secret found') }

		const valid = authenticator.check(code, user.two_factor_secret);
		if (!valid) { throw new UnauthorizedException('Invalid code')  }

		await this.prisma.$transaction([
			this.prisma.user.update({
				where: { id: userId },
				data: { is_2fa_enabled: false, two_factor_secret: null },
			}),
			this.prisma.recoveryCode.deleteMany({ where: { user_id: userId } }),
		]);

		await this.activity.recordForUser(userId, '2fa_disabled');
		return { enabled: false };
	}

	async recoveryStatus(userId: string) {
		const user = await this.prisma.user.findUnique({
			where: { id: userId },
			select: { is_2fa_enabled: true }
		});
		if (!user) { throw new NotFoundException() }

		const remaining = await this.prisma.recoveryCode.count({
			where: { user_id: userId, used_at: null },
		});
		return { enabled: user.is_2fa_enabled, remaining };
	}

	async regenerateRecoveryCodes(userId: string, code: string) {
		const user = await this.prisma.user.findUnique({
			where: { id: userId },
			select: { two_factor_secret: true, is_2fa_enabled: true }
		});
		if (!user) { throw new NotFoundException() }
		if (!user.is_2fa_enabled || !user.two_factor_secret) { throw new BadRequestException('Enable 2FA first') }

		const valid = authenticator.check(code, user.two_factor_secret);
		if (!valid) { throw new UnauthorizedException('Invalid code') }

		const recovery_codes = this.generateRecoveryCodes();
		await this.prisma.$transaction([
			this.prisma.recoveryCode.deleteMany({ where: { user_id: userId } }),
			this.prisma.recoveryCode.createMany({
				data: recovery_codes.map((c) => ({ user_id: userId, code_hash: this.hashRecoveryCode(c) })),
			}),
		]);

		return { recovery_codes };
	}

	async verify(two_factor_token: string, code: string) {
		const { payload, user } = await this.checkTwoFactorToken(two_factor_token);

		const valid = authenticator.check(code, user.two_factor_secret!);
		if (!valid) { await this.failAttempt(two_factor_token, payload.exp, 'Invalid code') }

		const session = await this.issueSession(two_factor_token, payload.exp, user);
		await this.activity.recordForUser(user.id, 'login_2fa', 'Password + authenticator code');
		return session;
	}

	async recover(two_factor_token: string, recovery_code: string) {
		const { payload, user } = await this.checkTwoFactorToken(two_factor_token);

		const used = await this.prisma.recoveryCode.updateMany({
			where: { user_id: user.id, code_hash: this.hashRecoveryCode(recovery_code), used_at: null },
			data: { used_at: new Date() },
		});
		if (used.count !== 1) { await this.failAttempt(two_factor_token, payload.exp, 'Invalid recovery code') }

		const session = await this.issueSession(two_factor_token, payload.exp, user);
		const remaining = await this.prisma.recoveryCode.count({
			where: { user_id: user.id, used_at: null },
		});
		await this.mail.sendRecoveryCodeUsed(user.email, remaining);
		await this.activity.recordForUser(user.id, 'login_recovery_code', `${remaining} codes left`);

		return { ...session, recovery_codes_remaining: remaining };
	}

	private async checkTwoFactorToken(two_factor_token: string) {
		let payload: any;
		try {
			payload = await this.jwt.verifyAsync(two_factor_token);
		} catch (error) {
			throw new UnauthorizedException('Invalid or expired 2fa token') ;
		}
		if (payload.purpose !== '2fa') { throw new UnauthorizedException('Invalid or expired 2fa token')  }
		if (await this.denylist.has(two_factor_token)) { throw new UnauthorizedException('Invalid or expired 2fa token') }

		const user = await this.prisma.user.findUnique({
			where: { id: payload.sub },
			include: { user_roles_organization: true }
		})

		if (!user || !user.is_2fa_enabled || !user.two_factor_secret) {
			throw new UnauthorizedException('Invalid or expired 2fa token')
		}
		return { payload, user };
	}

	private async failAttempt(two_factor_token: string, exp: number, message: string): Promise<never> {
		const attempts = await this.denylist.countFailedAttempt(two_factor_token, exp);
		if (attempts >= MAX_2FA_ATTEMPTS) {
			await this.denylist.add(two_factor_token, exp);
			throw new UnauthorizedException('Too many wrong codes: this 2fa token is no longer valid')
		}
		throw new UnauthorizedException(message)
	}

	private async issueSession(
		two_factor_token: string,
		exp: number,
		user: { id: string; email: string; created_at: Date; user_roles_organization: { org_id: string; role: string }[] },
	) {
		if (!(await this.denylist.claimOnce(two_factor_token, exp))) {
			throw new UnauthorizedException('Invalid or expired 2fa token')
		}

		const role = user.user_roles_organization[0];
		const access_token = await this.jwt.signAsync({
			iat_ms: Date.now(),
			sub: user.id,
			org_id: role.org_id,
			role: role.role,
		});

		return {
			access_token,
			token_type: 'Bearer',
			user: {
				id: user.id,
				org_id: role.org_id,
				email: user.email,
				role: role.role,
				created_at: user.created_at,
			},
		};
	}

	private generateRecoveryCodes(): string[] {
		return Array.from({ length: RECOVERY_CODE_COUNT }, () => {
			let raw = '';
			for (let i = 0; i < RECOVERY_CODE_LENGTH; i++) {
				raw += RECOVERY_ALPHABET[randomInt(RECOVERY_ALPHABET.length)];
			}
			return `${raw.slice(0, 5)}-${raw.slice(5)}`;
		});
	}

	private hashRecoveryCode(code: string): string {
		const normalized = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
		return createHash('sha256').update(normalized).digest('hex');
	}
}
