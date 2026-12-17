import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { googleConfigured } from '../strategy/google.strategy';

@Injectable()
export class GoogleGuard extends AuthGuard('google') {
	async canActivate(context: ExecutionContext): Promise<boolean> {
		const res = context.switchToHttp().getResponse();
		if (!googleConfigured()) {
			res.redirect(`${process.env.FRONTEND_URL}/login?error=google_disabled`);
			return false;
		}
		try {
			return (await super.canActivate(context)) as boolean;
		} catch {
			res.redirect(`${process.env.FRONTEND_URL}/login?error=google`);
			return false;
		}
	}
}
