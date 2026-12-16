import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { escapeHtml, renderEmail } from './email-layout';

@Injectable()
export class MailService {
	private readonly logger = new Logger(MailService.name);

	constructor(private readonly mailer: MailerService) {}

	async sendInvite(email: string, link: string, details: { orgName: string; role: string; invitedBy?: string } = { orgName: '', role: 'Member' }) {
		const org = details.orgName || 'an organization';
		const html = renderEmail({
			preheader: `Join ${org} on RedditLens as ${details.role}. The link works for 48 hours.`,
			title: `Join ${org} on RedditLens`,
			intro: `${details.invitedBy ? `<strong style="color:#18181B;">${escapeHtml(details.invitedBy)}</strong> invited you` : 'You have been invited'} to join <strong style="color:#18181B;">${escapeHtml(org)}</strong>. RedditLens reads Reddit threads and turns them into reports your team can act on.`,
			rows: [
				{ label: 'Organization', value: org },
				{ label: 'Your role', value: details.role },
				{ label: 'Invited email', value: email },
				{ label: 'Link valid for', value: '48 hours, one use' },
			],
			button: { label: 'Accept invite', url: link },
			note: `As <strong>${escapeHtml(details.role)}</strong> you can ${details.role === 'Admin' ? 'manage members, billing and every analysis' : details.role === 'Analyst' ? 'start, rename and re-run analyses' : 'read reports and ask the AI about them'}.`,
			footer: 'You get this email because an Admin invited this address. If you did not expect it, ignore it and nothing will happen.',
		});
		try {
			await this.mailer.sendMail({
				to: email,
				subject: `You're invited to join ${org} on RedditLens`,
				text: `${details.invitedBy ?? 'Someone'} invited you to join ${org} on RedditLens as ${details.role}.\n\nAccept the invite (valid 48 hours, one use): ${link}\n\nIf you did not expect this, ignore this email.`,
				html,
			});
		} catch (error: any) {
			this.logger.error(`Invite not sent: ${error.message}`);
			throw new ServiceUnavailableException('Could not send the email right now, try again in a few seconds');
		}
	}

	async sendPasswordReset(email: string, link: string) {
		try {
			await this.mailer.sendMail({
				to: email,
				subject: 'Reset your password',
				text: `Open this link to choose a new password (valid for 15 minutes): ${link}`,
				html: `<p>We received a request to reset your password.</p><p><a href="${link}">Choose a new password</a> (valid for 15 minutes)</p><p>If you did not ask for this, ignore this email.</p>`,
			});
		} catch (error: any) {
			this.logger.error(`Password reset email not sent: ${error.message}`);
		}
	}

	async sendExportReceipt(email: string) {
		const date = new Date().toUTCString();
		try {
			await this.mailer.sendMail({
				to: email,
				subject: 'Your data export',
				text: `A copy of your personal data was exported on ${date}. If this was not you, change your password now.`,
				html: `<p>A copy of your personal data was exported on ${date}.</p><p>If this was not you, change your password now.</p>`,
			});
		} catch (error: any) {
			this.logger.error(`Export receipt not sent: ${error.message}`);
		}
	}

	async sendDeletionReceipt(email: string) {
		const date = new Date().toUTCString();
		try {
			await this.mailer.sendMail({
				to: email,
				subject: 'Your account was deleted',
				text: `Your account and its personal data were deleted on ${date}. This email is your confirmation.`,
				html: `<p>Your account and its personal data were deleted on ${date}.</p><p>This email is your confirmation.</p>`,
			});
		} catch (error: any) {
			this.logger.error(`Deletion receipt not sent: ${error.message}`);
		}
	}

	async sendRecoveryCodeUsed(email: string, remaining: number) {
		const date = new Date().toUTCString();
		try {
			await this.mailer.sendMail({
				to: email,
				subject: 'A 2FA recovery code was used',
				text: `A recovery code was used to sign in to your account on ${date}. ${remaining} codes are left. If this was not you, change your password now.`,
				html: `<p>A recovery code was used to sign in to your account on ${date}.</p><p>${remaining} codes are left.</p><p>If this was not you, change your password now.</p>`,
			});
		} catch (error: any) {
			this.logger.error(`Recovery code notice not sent: ${error.message}`);
		}
	}
}
