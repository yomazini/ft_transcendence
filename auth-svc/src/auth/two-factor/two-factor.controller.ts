import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { TwoFactorService } from './two-factor.service';
import { JwtGuard } from '../guard/jwt.guard';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { RecoverTwoFactorDto, TwoFactorCodeDto, VerifyTwoFactorDto } from '../dto';

@ApiTags('auth')
@ApiBearerAuth()
@Controller('auth/2fa')
export class TwoFactorController {
	constructor(
		private readonly  twoFactorService: TwoFactorService,
	) {}

	@Post('setup')
	@UseGuards(JwtGuard)
	setupTwoFactor(@Req() req) {
		return this.twoFactorService.setup(req.user.sub);
	}

	@Post('enable')
	@HttpCode(200)
	@UseGuards(JwtGuard)
	enableTwoFactor(@Req() req, @Body() dto: TwoFactorCodeDto) {
		return this.twoFactorService.enable(req.user.sub, dto.code);
	}

	@Post('disable')
	@HttpCode(200)
	@UseGuards(JwtGuard)
	disableTwoFactor(@Req() req, @Body() dto: TwoFactorCodeDto) {
		return this.twoFactorService.disable(req.user.sub, dto.code);
	}

	@Post('verify')
	@HttpCode(200)
	verifyTwoFactor(@Body() dto: VerifyTwoFactorDto) {
		return this.twoFactorService.verify(dto.two_factor_token, dto.code);
	}

	@Post('recover')
	@HttpCode(200)
	recoverTwoFactor(@Body() dto: RecoverTwoFactorDto) {
		return this.twoFactorService.recover(dto.two_factor_token, dto.recovery_code);
	}

	@Get('recovery-codes')
	@UseGuards(JwtGuard)
	recoveryStatus(@Req() req) {
		return this.twoFactorService.recoveryStatus(req.user.sub);
	}

	@Post('recovery-codes')
	@HttpCode(200)
	@UseGuards(JwtGuard)
	regenerateRecoveryCodes(@Req() req, @Body() dto: TwoFactorCodeDto) {
		return this.twoFactorService.regenerateRecoveryCodes(req.user.sub, dto.code);
	}
}
