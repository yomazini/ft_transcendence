import { ActivityService } from 'src/activity/activity.service';
import { BadRequestException, ConflictException, Injectable,UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import * as argon from 'argon2';
import { AcceptInviteDto, ChangeEmailDto, ChangePasswordDto, Complete42Dto, CompleteGoogleDto, DeleteAccountDto, ForgotPasswordDto, LoginDto, RegisterDto, ResetPasswordDto } from './dto';
import { JwtService } from '@nestjs/jwt';
import { MailService } from 'src/mail/mail.service';
import { MetricsService } from 'src/metrics/metrics.service';
import { BillingService } from 'src/org/billing.service';
import { TokenDenylist } from './token-denylist.service';
import { cancelOrgSubscription } from 'src/org/cancel-subscription';

@Injectable()
export class AuthService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly jwt: JwtService,
		private readonly mail: MailService,
		private readonly metrics: MetricsService,
		private readonly billing: BillingService,
		private readonly denylist: TokenDenylist,
		private readonly activity: ActivityService,
	) {}

	async register(dto: RegisterDto) {
		try {
			const hash = await argon.hash(dto.password);

			const { org, user, role } = await this.prisma.$transaction(async (tx) => {
				const org = await tx.organization.create({
					data: {
						name:dto.org_name,
						description: dto.org_description,
					}
				});
				const user = await tx.user.create({
					data: {
						email: dto.email,
						password: hash,
					},
				});
				const role = await tx.role_and_organization.create({
					data: {
						user_id: user.id,
						org_id: org.id,
						role: 'Admin',
					},
				});
				return { org, user, role };
			});

			this.metrics.signups.inc({ source: 'email' });

			const access_token = await this.jwt.signAsync({
				iat_ms: Date.now(),
				sub: user.id,
				org_id: org.id,
				role: role.role,
			})
			return {
				access_token,
				token_type: 'Bearer',
				user: {
					id: user.id,
					org_id: org.id,
					email: user.email,
					role: role.role,
					created_at: user.created_at,
				},
			};
		} catch (error: any) {
			if (error.code === 'P2002') {
				throw new ConflictException('User already exists');
			}
			throw error;
		}
	}

	async login(dto: LoginDto) {
		const user = await this.prisma.user.findUnique({
			where: { email: dto.email },
			include: { user_roles_organization: true },
		});
		if (!user) {
			this.metrics.logins.inc({ method: 'password', result: 'failure' });
			throw new UnauthorizedException('Invalid credentials');
		}
		const passwordMatches = await argon.verify(user.password, dto.password);
		if (!passwordMatches) {
			this.metrics.logins.inc({ method: 'password', result: 'failure' });
			const failedOrg = user.user_roles_organization[0]?.org_id;
			if (failedOrg) await this.activity.record({ orgId: failedOrg, userId: user.id, email: user.email, action: 'login_failed', detail: 'Wrong password' });
			throw new UnauthorizedException('Invalid credentials');
		}
		const role = user.user_roles_organization[0];
		if (user.is_2fa_enabled) {
			const two_factor_token = await this.jwt.signAsync({
				iat_ms: Date.now(),
				sub: user.id,
				purpose: '2fa'}, { expiresIn: '5m'});

			return { two_factor_required: true, two_factor_token }
		}
		const access_token = await this.jwt.signAsync({
			iat_ms: Date.now(),
			sub: user.id,
			org_id: role.org_id,
			role: role.role,
		});

		this.metrics.logins.inc({ method: 'password', result: 'success' });
		await this.activity.record({ orgId: role.org_id, userId: user.id, email: user.email, action: 'login', detail: 'Password' });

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

	async me(userId: string) { 
		const user = await this.prisma.user.findUnique({
			where: {id: userId},
			include: { user_roles_organization: true },
		})
		if (!user) {
			throw new UnauthorizedException('User not found');
		}
		const role = user.user_roles_organization[0];
		return {
			id: user.id,
			org_id: role.org_id,
			email: user.email,
			is_2fa_enabled: user.is_2fa_enabled,
			role: role.role,
			created_at: user.created_at,
		};
	}

	async fortyTwoLogin(profile: any) {
		const email = String(profile.emails[0].value).trim().toLowerCase();
		const user = await this.prisma.user.findUnique({
			where: { email },
			include: { user_roles_organization: true },
		})
		if (!user) {
			const signup_token = await this.jwt.signAsync({
				iat_ms: Date.now(),
				email,
				username: profile.username,
				provider: '42',
				purpose: 'complete-signup',}
				, { expiresIn: '10m' }
			)
			return { signup_token };
		}
		return this.oauthSession(user, '42');
	}

	async googleLogin(profile: any) {
		const google_id = String(profile.id ?? '');
		const entry = profile.emails?.[0];
		const verified = entry?.verified === true || entry?.verified === 'true' || profile._json?.email_verified === true;
		if (!google_id || !entry?.value || !verified) {
			this.metrics.logins.inc({ method: 'google', result: 'failure' });
			return { error: 'google_unverified' as const };
		}
		const email = String(entry.value).trim().toLowerCase();
		let user = await this.prisma.user.findUnique({
			where: { google_id },
			include: { user_roles_organization: true },
		});
		if (!user) {
			user = await this.prisma.user.findUnique({
				where: { email },
				include: { user_roles_organization: true },
			});
			if (user && user.google_id && user.google_id !== google_id) {
				this.metrics.logins.inc({ method: 'google', result: 'failure' });
				return { error: 'google_mismatch' as const };
			}
			if (user && !user.google_id) {
				await this.prisma.user.update({ where: { id: user.id }, data: { google_id } });
			}
		}
		if (!user) {
			const signup_token = await this.jwt.signAsync({
				iat_ms: Date.now(),
				email,
				google_id,
				provider: 'google',
				purpose: 'complete-signup',
			}, { expiresIn: '10m' });
			return { signup_token };
		}
		return this.oauthSession(user, 'google');
	}

	private async oauthSession(
		user: { id: string; email: string; created_at: Date; is_2fa_enabled: boolean; user_roles_organization: { org_id: string; role: any }[] },
		provider: '42' | 'google',
	) {
		if (user.is_2fa_enabled) {
			const two_factor_token = await this.jwt.signAsync({
				iat_ms: Date.now(),
				sub: user.id,
				purpose: '2fa'}, { expiresIn: '5m'});

			return { two_factor_required: true, two_factor_token }
		}
		const role = user.user_roles_organization[0];
		const access_token = await this.jwt.signAsync({
			iat_ms: Date.now(),
			sub: user.id,
			org_id: role.org_id,
			role: role.role,
		});

		this.metrics.logins.inc({ method: provider, result: 'success' });
		await this.activity.record({
			orgId: role.org_id,
			userId: user.id,
			email: user.email,
			action: provider === 'google' ? 'login_google' : 'login_42',
			detail: provider === 'google' ? 'Google' : '42 intra',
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

	async completeGoogleLogin(dto: CompleteGoogleDto) {
		return this.completeOAuthSignup(dto, 'google');
	}

	async complete42Login(dto: Complete42Dto) {
		return this.completeOAuthSignup(dto, '42');
	}

	private async completeOAuthSignup(dto: Complete42Dto, provider: '42' | 'google') {
		let payload: any;
		try {
			payload = await this.jwt.verifyAsync(dto.signup_token);

		} catch (error) {
			throw new UnauthorizedException('Invalid or expired signup token');
		}
		if (payload.purpose !== 'complete-signup' || (payload.provider ?? '42') !== provider) {
			throw new UnauthorizedException('Invalid signup token');
		}
		if (!(await this.denylist.claimOnce(dto.signup_token, payload.exp))) {
			throw new UnauthorizedException('Signup link already used');
		}

		try {
			const hash = await argon.hash(dto.password);

			const { org, user, role } = await this.prisma.$transaction(async (tx) => {
				const org = await tx.organization.create({
					data: {
						name: dto.org_name,
						description: dto.org_description,
					},
				});

				const user = await tx.user.create({
					data: {
						email: payload.email,
						password: hash,
						google_id: provider === 'google' ? payload.google_id : undefined,
					},
				})

				const role = await tx.role_and_organization.create({
					data: {
						user_id: user.id,
						org_id: org.id,
						role: 'Admin',
					},
				});

				return { org, user, role };
			});

			this.metrics.signups.inc({ source: provider });

			const access_token = await this.jwt.signAsync({
				iat_ms: Date.now(),
				sub: user.id,
				org_id: org.id,
				role: role.role,
			})

			return {
				access_token,
				token_type: 'Bearer',
				user: {
					id: user.id,
					org_id: org.id,
					email: user.email,
					role: role.role,
					created_at: user.created_at,
				}
			}
		} catch(error: any) {
			if (error.code === 'P2002') {
				throw new ConflictException('User already exists');
			}
			throw error;
		}
	}

	async acceptInvite(dto: AcceptInviteDto) {
		let payload: any;
		try {
			payload = await this.jwt.verifyAsync(dto.invite_token);
		} catch (error) {
			throw new UnauthorizedException('Invalid or expired invite token');
		}
		if (payload.purpose !== 'invite') {
			throw new UnauthorizedException('Invalid invite token');
		}
		await this.billing.assertCanAddMember(payload.org_id);
		if (!(await this.denylist.claimOnce(dto.invite_token, payload.exp))) {
			throw new UnauthorizedException('Invite link already used');
		}
		try {
			const hash = await argon.hash(dto.password);

			const { user, role } = await this.prisma.$transaction(async (tx) => {
				await this.prisma.lock_organization(tx, payload.org_id);
				await this.billing.assertCanAddMember(payload.org_id, tx);

				const user = await tx.user.create({
					data: {
						email: payload.email,
						password: hash,
					},
				});

				const role = await tx.role_and_organization.create({
					data: {
						user_id: user.id,
						org_id: payload.org_id,
						role: payload.role,
					}
				})

				return { user, role };
			});

			this.metrics.signups.inc({ source: 'invite' });
			await this.activity.record({ orgId: payload.org_id, userId: user.id, email: user.email, action: 'invite_accepted', detail: `Joined as ${role.role}` });

			const access_token = await this.jwt.signAsync({
				iat_ms: Date.now(),
				sub: user.id,
				org_id: payload.org_id,
				role: role.role,
			})

			return {
				access_token,
				token_type: 'Bearer',
				user: {
					id: user.id,
					org_id: payload.org_id,
					email: user.email,
					role: role.role,
					created_at: user.created_at,
				}
			}

		} catch (error: any) {
			if (error.code === 'P2002') {
				throw new ConflictException('User already exists');
			}
			if (error.code === 'P2003') {
				throw new BadRequestException('This organization no longer exists');
			}
			if (this.prisma.lock_conflict(error)) {
				throw new ConflictException('Busy, please try again');
			}
			throw error;
		}
	}

	async changePassword(userId: string, dto: ChangePasswordDto) {
		const user = await this.prisma.user.findUnique({
			where: {id: userId},
		});

		if (!user) { throw new UnauthorizedException(); }

		const passwordMatches = await argon.verify(user.password, dto.current_password);
		if (!passwordMatches) {
			throw new UnauthorizedException('Invalid credentials');
		}
		const hash = await argon.hash(dto.new_password);

		await this.prisma.user.update({
			where: { id: userId }, data: { password: hash },
		})
		await this.denylist.revokeUser(userId);

		this.metrics.passwordChanges.inc({ kind: 'change' });
		await this.activity.recordForUser(userId, 'password_changed');

		return { message: 'Password changed'};
	}

	async changeEmail(userId: string, dto: ChangeEmailDto) {
		const user = await this.prisma.user.findUnique({
			where: { id: userId },
		});
		if (!user) { throw new UnauthorizedException(); }

		const passwordMatches = await argon.verify(user.password, dto.password);
		if (!passwordMatches) {
			throw new UnauthorizedException('Invalid credentials');
		}

		try {
			const update = await this.prisma.user.update({
				where: { id:userId }, data: { email: dto.new_email },
			});
			await this.activity.recordForUser(update.id, 'email_changed', `From ${user.email}`);
			return { id: update.id, email: update.email };
		} catch(error: any) {
			if (error.code === 'P2002') {
				throw new ConflictException('Email already in use');
			}
			throw error;
		}
	}

	async forgotPassword(dto: ForgotPasswordDto) {
		const user = await this.prisma.user.findUnique({
			where: { email: dto.email },
		});

		if (user) {
			const reset_token = await this.jwt.signAsync({
				iat_ms: Date.now(),
				sub: user.id,
				purpose: 'reset'}, { expiresIn: '15m' }
			)

			const link = `${process.env.FRONTEND_URL}/reset-password#reset_token=${reset_token}`;

			await this.mail.sendPasswordReset(user.email, link);
		}

		return { message: 'If this email exists, a reset link was sent' };
	}

	async resetPassword(dto: ResetPasswordDto) {
		let payload: any;
		try {
			payload = await this.jwt.verifyAsync(dto.reset_token);
		} catch (error) {
			throw new UnauthorizedException('Invalid or expired reset token');
		}
		if (payload.purpose !== 'reset') {
			throw new UnauthorizedException('Invalid reset token');
		}
		if (await this.denylist.isRevoked(payload) || !(await this.denylist.claimOnce(dto.reset_token, payload.exp))) {
			throw new UnauthorizedException('Reset link already used');
		}

		const hash = await argon.hash(dto.new_password);

		try {
			await this.prisma.user.update({
				where: { id: payload.sub }, data: { password: hash },
			})
		} catch (error: any) {
			if (error.code === 'P2025') {
				throw new UnauthorizedException('Invalid reset token');
			}
			throw error;
		}
		await this.denylist.revokeUser(payload.sub);

		this.metrics.passwordChanges.inc({ kind: 'reset' })
		
		return { message: 'Password changed' };
	}

	async exportData(userId: string) {
		const user = await this.prisma.user.findUnique({
			where: { id: userId },
			include: { user_roles_organization: { include: { organization: true } }}
		})

		if (!user) { throw new UnauthorizedException(); }

		const membership = user.user_roles_organization[0];
		const activity = await this.prisma.activityLog.findMany({
			where: { user_id: userId },
			orderBy: { created_at: 'desc' },
			select: { action: true, detail: true, created_at: true },
		});

		await this.mail.sendExportReceipt(user.email);

		return {
			exported_at: new Date().toISOString(),
			user: {
				id: user.id,
				email: user.email,
				created_at: user.created_at,
				two_factor_enabled: user.is_2fa_enabled,
			},
			membership: {
				role: membership.role,
			},
			organization: {
				id: membership.organization.id,
				name: membership.organization.name,
				description: membership.organization.description,
				created_at: membership.organization.created_at,
			},
			activity,
		};
	}

	myActivity(userId: string, limit: number) {
		return this.activity.listForUser(userId, limit);
	}

	async deleteAccount(userId: string, dto: DeleteAccountDto) {
		const user = await this.prisma.user.findUnique({
			where: {id: userId},
			include: { user_roles_organization: true },
		});

		if (!user) { throw new UnauthorizedException(); }

		const passwordMatches = await argon.verify(user.password, dto.password);
		if (!passwordMatches) { throw new UnauthorizedException('Invalid credentials'); }

		const orgId = user.user_roles_organization[0].org_id;

		const memberCount = await this.prisma.role_and_organization.count({
			where: { org_id: orgId },
		});
		if (memberCount === 1) {
			await cancelOrgSubscription(this.billing, {
				userId,
				organizationId: orgId,
				role: user.user_roles_organization[0].role,
			});
		}

		try {
			await this.prisma.$transaction(async (tx) => {
				await this.prisma.lock_organization(tx, orgId);

				const membership = await tx.role_and_organization.findFirst({
					where: { user_id: userId, org_id: orgId },
				});
				if (!membership) { throw new UnauthorizedException(); }

				const members = await tx.role_and_organization.count({
					where: { org_id: orgId },
				});

				if (members === 1) {
					await tx.organization.delete({ where: { id: orgId } });
					await tx.user.delete({ where: { id: userId } });
					return;
				}

				if (membership.role === 'Admin') {
					const admins = await tx.role_and_organization.count({
						where: { org_id: orgId, role: 'Admin' },
					});
					if (admins === 1) {
						throw new BadRequestException('An organization must keep at least one Admin');
					}
				}

				await tx.user.delete({ where: { id: userId } });
			});
		} catch (error: any) {
			if (this.prisma.lock_conflict(error)) {
				throw new ConflictException('Busy, please try again');
			}
			throw error;
		}

		await this.denylist.revokeUser(userId);
		await this.mail.sendDeletionReceipt(user.email);
	}
}
