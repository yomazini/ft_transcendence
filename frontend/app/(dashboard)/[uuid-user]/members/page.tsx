"use client";

import { useState, type FormEvent } from "react";
import { Identicon } from "@/components/brand/identicon";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Eye, LineChart, ShieldCheck, Trash2, UserPlus, type LucideIcon } from "lucide-react";
import { PageHeader, PageShell } from "@/components/dashboard/overview/page-header";
import { RoleConfirmButton } from "@/components/new-job/RoleConfirmButton";
import { ActivityLog } from "@/components/members/activity-log";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMembers } from "@/hooks/useMembers";
import { changeRole, inviteMember, removeMember } from "@/lib/api/members";
import { isValidEmail, MAX_EMAIL_LENGTH, type Role } from "@/lib/auth";

const ROLES: Role[] = ["Admin", "Analyst", "Viewer"];

const ROLE_INFO: Record<Role, { icon: LucideIcon; text: string }> = {
	Admin: { icon: ShieldCheck, text: "Everything: members, billing, delete analyses" },
	Analyst: { icon: LineChart, text: "Start, rename and re-run analyses" },
	Viewer: { icon: Eye, text: "Read reports and ask the AI" },
};

export default function MembersPage() {
	const queryClient = useQueryClient();
	const { members, loading, error, orgId, me } = useMembers();
	const isAdmin = me?.role === "Admin";

	const [email, setEmail] = useState<string>("");
	const [role, setRole] = useState<Role>("Viewer");
	const [notice, setNotice] = useState<string>("");
	const [problem, setProblem] = useState<string>("");

	const refresh = () => {
		queryClient.invalidateQueries({ queryKey: ["members"] });
		queryClient.invalidateQueries({ queryKey: ["activity"] });
	};
	const onError = (err: Error) => {
		setNotice("");
		setProblem(err.message);
	};

	const invite = useMutation({
		mutationFn: () => inviteMember(orgId as string, email.trim(), role),
		onSuccess: () => {
			setProblem("");
			queryClient.invalidateQueries({ queryKey: ["activity"] });
			setNotice(`Invitation sent to ${email.trim()}.`);
			setEmail("");
		},
		onError,
	});
	const updateRole = useMutation({
		mutationFn: (v: { userId: string; role: Role }) => changeRole(orgId as string, v.userId, v.role),
		onSuccess: () => {
			setProblem("");
			refresh();
		},
		onError,
	});
	const remove = useMutation({
		mutationFn: (userId: string) => removeMember(orgId as string, userId),
		onSuccess: () => {
			setProblem("");
			refresh();
		},
		onError,
	});

	function handleInvite(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		if (!isValidEmail(email.trim())) {
			setProblem("Enter a valid email address.");
			return;
		}
		invite.mutate();
	}

	const counts = ROLES.map((r) => ({ role: r, count: members.filter((m) => m.role === r).length }));

	return (
		<PageShell narrow>
			<PageHeader
				title="Members"
				description={isAdmin ? "Invite people and choose what they can do." : "People in your organization. Only an Admin can invite or change members."}
			/>

			<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
				{counts.map(({ role: r, count }) => {
					const info = ROLE_INFO[r];
					return (
						<div key={r} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
							<span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-raised text-foreground">
								<info.icon className="size-4" aria-hidden="true" />
							</span>
							<div className="min-w-0">
								<p className="text-sm font-medium">{r} <span className="ml-1 font-mono text-xs text-muted-foreground">{count}</span></p>
								<p className="text-xs leading-snug text-muted-foreground">{info.text}</p>
							</div>
						</div>
					);
				})}
			</div>

			{isAdmin && (
				<section className="rounded-2xl border border-border bg-card p-5">
					<h2 className="text-sm font-semibold">Invite a teammate</h2>
					<p className="mt-0.5 text-xs text-muted-foreground">They get an email link that is valid for 48 hours.</p>
					<form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={handleInvite} noValidate>
						<Input
							aria-label="Email to invite"
							type="email"
							placeholder="teammate@example.com"
							value={email}
							maxLength={MAX_EMAIL_LENGTH}
							onChange={(e) => setEmail(e.target.value)}
							disabled={invite.isPending}
							className="h-10 rounded-xl sm:flex-1"
						/>
						<select
							aria-label="Role of the invited member"
							className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-ring"
							value={role}
							onChange={(e) => setRole(e.target.value as Role)}
							disabled={invite.isPending}
						>
							{ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
						</select>
						<Button type="submit" disabled={invite.isPending} className="h-10 gap-2 rounded-xl px-5">
							<UserPlus className="size-4" aria-hidden="true" />
							{invite.isPending ? "Sending…" : "Send invite"}
						</Button>
					</form>
					{notice && <p role="status" className="mt-3 rounded-lg bg-positive/10 px-3 py-2 text-sm text-positive">{notice}</p>}
					{problem && <p role="alert" className="mt-3 rounded-lg bg-negative/10 px-3 py-2 text-sm text-negative">{problem}</p>}
				</section>
			)}

			<section className="rounded-2xl border border-border bg-card">
				<header className="px-5 pt-5">
					<h2 className="text-sm font-semibold">Team</h2>
					<p className="mt-0.5 text-xs text-muted-foreground">{members.length} member{members.length === 1 ? "" : "s"}</p>
				</header>
				<div className="p-2 pt-3">
					{loading ? (
						<ul className="flex flex-col gap-2 p-3" aria-busy="true">
							{[0, 1, 2].map((i) => <li key={i} className="h-12 animate-pulse rounded-xl bg-surface-raised" />)}
						</ul>
					) : error ? (
						<p className="p-3 text-sm text-negative">{error.message}</p>
					) : (
						<ul className="flex flex-col">
							{members.map((member) => {
								const isMe = member.id === me?.id;
								const Icon = ROLE_INFO[member.role as Role]?.icon ?? Eye;
								return (
									<li key={member.id} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-surface-raised/60">
										<Identicon seed={member.id} size={36} />
										<div className="min-w-0 flex-1">
											<p className="truncate text-sm font-medium">
												{member.email}
												{isMe && <span className="ml-2 rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-medium text-accent-foreground">you</span>}
											</p>
											<p className="text-xs text-muted-foreground">Joined {new Date(member.created_at).toLocaleDateString()}</p>
										</div>
										{isAdmin && !isMe ? (
											<select
												aria-label={`Role of ${member.email}`}
												className="h-8 rounded-lg border border-border bg-background px-2 text-xs outline-none focus:border-ring"
												value={member.role}
												onChange={(e) => updateRole.mutate({ userId: member.id, role: e.target.value as Role })}
												disabled={updateRole.isPending}
											>
												{ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
											</select>
										) : (
											<span className="inline-flex items-center gap-1 rounded-full bg-surface-raised px-2 py-0.5 text-[11px] text-muted-foreground">
												<Icon className="size-3" aria-hidden="true" /> {member.role}
											</span>
										)}
										{isAdmin && !isMe ? (
											<RoleConfirmButton
												role={me?.role ?? null}
												roles={["Admin"]}
												trigger={<Button variant="ghost" size="icon" aria-label={`Remove ${member.email}`} className="hover:text-negative" disabled={remove.isPending}><Trash2 className="size-4" /></Button>}
												cancel={<Button variant="outline">Cancel</Button>}
												confirm={<Button variant="destructive" onClick={() => remove.mutate(member.id)}>Remove</Button>}
												title={`Remove ${member.email}?`}
												description="Their account is deleted and they lose access right away. This cannot be undone."
												danger={true}
											/>
										) : (
											<span className="size-9" aria-hidden="true" />
										)}
									</li>
								);
							})}
						</ul>
					)}
				</div>
			</section>

			{isAdmin && orgId && <ActivityLog orgId={orgId} />}
		</PageShell>
	);
}
