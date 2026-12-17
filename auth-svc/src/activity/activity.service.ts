import { ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

export type ActivityAction =
	| 'login'
	| 'login_failed'
	| 'login_42'
	| 'login_google'
	| 'login_2fa'
	| 'login_recovery_code'
	| 'signup'
	| 'invite_sent'
	| 'invite_accepted'
	| 'role_changed'
	| 'member_removed'
	| 'password_changed'
	| 'password_reset'
	| 'email_changed'
	| '2fa_enabled'
	| '2fa_disabled'
	| 'recovery_codes_regenerated'
	| 'org_updated';

type Entry = { orgId: string; userId?: string | null; email: string; action: ActivityAction; detail?: string };

@Injectable()
export class ActivityService {
	private readonly logger = new Logger(ActivityService.name);

	constructor(private readonly prisma: PrismaService) {}

	async record(entry: Entry) {
		try {
			await this.prisma.activityLog.create({
				data: {
					org_id: entry.orgId,
					user_id: entry.userId ?? null,
					email: entry.email,
					action: entry.action,
					detail: entry.detail?.slice(0, 300),
				},
			});
		} catch (error) {
			this.logger.warn(`activity not recorded: ${entry.action}`);
		}
	}

	async recordForUser(userId: string, action: ActivityAction, detail?: string) {
		try {
			const user = await this.prisma.user.findUnique({
				where: { id: userId },
				select: { email: true, user_roles_organization: { select: { org_id: true } } },
			});
			const orgId = user?.user_roles_organization[0]?.org_id;
			if (!user || !orgId) return;
			await this.record({ orgId, userId, email: user.email, action, detail });
		} catch (error) {
			this.logger.warn(`activity not recorded: ${action}`);
		}
	}

	async list(id: string, userOrgId: string, role: string, limit: number) {
		if (id !== userOrgId) { throw new NotFoundException(); }
		if (role !== 'Admin') { throw new ForbiddenException(); }
		const take = Number.isFinite(limit) ? Math.min(Math.max(Math.trunc(limit), 1), 200) : 50;
		const [org, rows] = await Promise.all([
			this.prisma.organization.findUnique({ where: { id }, select: { name: true } }),
			this.prisma.activityLog.findMany({
				where: { org_id: id },
				orderBy: { created_at: 'desc' },
				take,
				select: { id: true, user_id: true, email: true, action: true, detail: true, created_at: true },
			}),
		]);
		if (!org) { throw new NotFoundException(); }
		return { organization: org.name, activity: rows };
	}

	async listForUser(userId: string, limit: number) {
		const take = Number.isFinite(limit) ? Math.min(Math.max(Math.trunc(limit), 1), 100) : 20;
		return this.prisma.activityLog.findMany({
			where: { user_id: userId },
			orderBy: { created_at: 'desc' },
			take,
			select: { id: true, action: true, detail: true, created_at: true },
		});
	}
}
