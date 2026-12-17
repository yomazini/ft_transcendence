import {
	Body,
	Controller,
	Get,
	HttpCode,
	Post,
	Req,
	Query,
	UseGuards,
	Res,
	Delete,
	Patch,
} from '@nestjs/common';
import {
	AcceptInviteDto,
	ChangeEmailDto,
	ChangePasswordDto,
	Complete42Dto,
	CompleteGoogleDto,
	DeleteAccountDto,
	ForgotPasswordDto,
	LoginDto,
	RegisterDto,
	ResetPasswordDto,
} from './dto';
import { AuthService } from './auth.service';
import { JwtGuard } from './guard/jwt.guard';
import { FortyTwoGuard } from './guard/42.guard';
import { GoogleGuard } from './guard/google.guard';
import { TokenDenylist } from './token-denylist.service';
import { ExtractJwt } from 'passport-jwt';
import { MetricsService } from 'src/metrics/metrics.service';
import { ApiTags, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
	constructor(
		private readonly authService: AuthService,
		private readonly denylist: TokenDenylist,
		private readonly metrics: MetricsService,
	) {}

	@ApiResponse({ status: 201, description: 'User created' })
	@ApiResponse({
		status: 400,
		description: 'Invalid body or user already exists',
	})
	@Post('signup')
	register(@Body() registerDto: RegisterDto) {
		return this.authService.register(registerDto);
	}

	@Post('login')
	@HttpCode(200)
	@ApiResponse({ status: 200, description: 'Returns access_token' })
	@ApiResponse({ status: 401, description: 'Invalid credentials' })
	login(@Body() loginDto: LoginDto) {
		return this.authService.login(loginDto);
	}

	@ApiBearerAuth()
	@UseGuards(JwtGuard)
	@ApiResponse({ status: 200, description: 'Current user' })
	@ApiResponse({ status: 401, description: 'Missing or invalid token' })
	@Get('me')
	GetMe(@Req() req) {
		return this.authService.me(req.user.sub);
	}

	@ApiBearerAuth()
	@UseGuards(JwtGuard)
	@ApiResponse({ status: 200, description: 'Recent security events of the current user' })
	@ApiResponse({ status: 401, description: 'Missing or invalid token' })
	@Get('activity')
	myActivity(@Req() req, @Query('limit') limit?: string) {
		return this.authService.myActivity(req.user.sub, Number(limit ?? 20));
	}

	@Get('42')
	@UseGuards(FortyTwoGuard)
	@ApiResponse({ status: 302, description: 'Redirect (to 42 / to frontend)' })
	fortyTwoAuth() {}

	@Get('42/callback')
	@UseGuards(FortyTwoGuard)
	@ApiResponse({ status: 302, description: 'Redirect (to 42 / to frontend)' })
	async fortyTwoAuthCallback(@Req() req, @Res() res) {
		const result = await this.authService.fortyTwoLogin(req.user);
		if ('signup_token' in result) {
			return res.redirect(
				`${process.env.FRONTEND_URL}/auth/42/complete#signup_token=${result.signup_token}`,
			);
		}
		if ('two_factor_token' in result) {
			return res.redirect(
				`${process.env.FRONTEND_URL}/login/2fa#two_factor_token=${result.two_factor_token}`,
			);
		}
		return res.redirect(
			`${process.env.FRONTEND_URL}/auth/42/done#token=${result.access_token}`,
		);
	}

	@ApiResponse({
		status: 201,
		description: 'Account created, returns access_token',
	})
	@ApiResponse({ status: 401, description: 'Invalid or expired signup_token' })
	@Post('42/complete')
	complete42Auth(@Body() dto: Complete42Dto) {
		return this.authService.complete42Login(dto);
	}

	@Get('google')
	@UseGuards(GoogleGuard)
	@ApiResponse({ status: 302, description: 'Redirect (to Google / to frontend)' })
	googleAuth() {}

	@Get('google/callback')
	@UseGuards(GoogleGuard)
	@ApiResponse({ status: 302, description: 'Redirect (to Google / to frontend)' })
	async googleAuthCallback(@Req() req, @Res() res) {
		const result = await this.authService.googleLogin(req.user);
		if ('error' in result) {
			return res.redirect(`${process.env.FRONTEND_URL}/login?error=${result.error}`);
		}
		if ('signup_token' in result) {
			return res.redirect(
				`${process.env.FRONTEND_URL}/auth/google/complete#signup_token=${result.signup_token}`,
			);
		}
		if ('two_factor_token' in result) {
			return res.redirect(
				`${process.env.FRONTEND_URL}/login/2fa#two_factor_token=${result.two_factor_token}`,
			);
		}
		return res.redirect(
			`${process.env.FRONTEND_URL}/auth/google/done#token=${result.access_token}`,
		);
	}

	@ApiResponse({
		status: 201,
		description: 'Account created, returns access_token',
	})
	@ApiResponse({ status: 401, description: 'Invalid or expired signup_token' })
	@Post('google/complete')
	completeGoogleAuth(@Body() dto: CompleteGoogleDto) {
		return this.authService.completeGoogleLogin(dto);
	}

	@ApiResponse({ status: 201, description: 'Invite accepted' })
	@ApiResponse({
		status: 400,
		description: 'User already exists or organization deleted',
	})
	@ApiResponse({ status: 401, description: 'Invalid or expired invite token' })
	@Post('invite/accept')
	acceptInvitation(@Body() dto: AcceptInviteDto) {
		return this.authService.acceptInvite(dto);
	}

	@ApiBearerAuth()
	@Post('change-password')
	@UseGuards(JwtGuard)
	@HttpCode(200)
	@ApiResponse({ status: 200, description: 'Password changed' })
	@ApiResponse({
		status: 401,
		description: 'Wrong current password or bad token',
	})
	changePassword(@Body() dto: ChangePasswordDto, @Req() req) {
		return this.authService.changePassword(req.user.sub, dto);
	}

	@ApiBearerAuth()
	@Patch('email')
	@UseGuards(JwtGuard)
	@ApiResponse({ status: 200, description: 'Email changed' })
	@ApiResponse({ status: 401, description: 'Bad token or password' })
	@ApiResponse({
		status: 400,
		description: 'Invalid email or email already in use',
	})
	changeEmail(@Body() dto: ChangeEmailDto, @Req() req) {
		return this.authService.changeEmail(req.user.sub, dto);
	}

	@Post('forgot-password')
	@HttpCode(200)
	@ApiResponse({ status: 200, description: 'Always 200 (no email leak)' })
	forgotPassword(@Body() dto: ForgotPasswordDto) {
		return this.authService.forgotPassword(dto);
	}

	@Post('reset-password')
	@HttpCode(200)
	@ApiResponse({ status: 200, description: 'Password reset' })
	@ApiResponse({
		status: 400,
		description: 'Invalid body (new password too short)',
	})
	@ApiResponse({ status: 401, description: 'Invalid or expired reset token' })
	resetPassword(@Body() dto: ResetPasswordDto) {
		return this.authService.resetPassword(dto);
	}

	@ApiBearerAuth()
	@Post('gdpr/export')
	@UseGuards(JwtGuard)
	@HttpCode(200)
	@ApiResponse({ status: 200, description: 'User data as JSON' })
	@ApiResponse({ status: 401, description: 'Missing or invalid token' })
	exportData(@Req() req) {
		return this.authService.exportData(req.user.sub);
	}

	@ApiBearerAuth()
	@Delete('gdpr/delete')
	@UseGuards(JwtGuard)
	@HttpCode(204)
	@ApiResponse({ status: 204, description: 'Account deleted' })
	@ApiResponse({
		status: 400,
		description: 'Last Admin of an organization that still has members',
	})
	@ApiResponse({ status: 401, description: 'Bad token or password' })
	deleteAccount(@Req() req, @Body() dto: DeleteAccountDto) {
		return this.authService.deleteAccount(req.user.sub, dto);
	}

	@ApiBearerAuth()
	@Post('logout')
	@UseGuards(JwtGuard)
	@HttpCode(204)
	@ApiResponse({ status: 204, description: 'Token revoked' })
	@ApiResponse({ status: 401, description: 'Missing or invalid token' })
	async logout(@Req() req) {
		const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
		if (token) {
			await this.denylist.add(token, req.user.exp);
			await this.denylist.revokeUser(req.user.sub);
		}
		this.metrics.logouts.inc();
	}
	
	@ApiBearerAuth()
	@Get('verify')
	@UseGuards(JwtGuard)
	@HttpCode(204)
	@ApiResponse({
		status: 204,
		description: 'Valid, sets X-User-Id / X-Org-Id / X-Role',
	})
	@ApiResponse({ status: 401, description: 'Missing or invalid token' })
	verify(@Req() req, @Res({ passthrough: true }) res) {
		res.setHeader('X-User-Id', req.user.sub);
		res.setHeader('X-Org-Id', req.user.org_id);
		res.setHeader('X-Role', req.user.role);
	}
}
