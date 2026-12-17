"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
	Building2, KeyRound, LogIn, Mail, ShieldAlert, ShieldCheck, ShieldOff, UserMinus, UserPlus, UserRoundCheck, UserRoundCog, type LucideIcon,
} from "lucide-react";
import { Identicon } from "@/components/brand/identicon";
import { getActivity } from "@/lib/api/members";

type Tone = "positive" | "negative" | "neutral" | "primary";

export const ACTIONS: Record<string, { label: string; icon: LucideIcon; tone: Tone; group: "auth" | "team" | "security" }> = {
	login: { label: "Signed in", icon: LogIn, tone: "positive", group: "auth" },
	login_42: { label: "Signed in with 42", icon: LogIn, tone: "positive", group: "auth" },
	login_google: { label: "Signed in with Google", icon: LogIn, tone: "positive", group: "auth" },
	login_2fa: { label: "Signed in with 2FA", icon: LogIn, tone: "positive", group: "auth" },
	login_recovery_code: { label: "Signed in with a recovery code", icon: KeyRound, tone: "primary", group: "auth" },
	login_failed: { label: "Failed sign-in", icon: ShieldAlert, tone: "negative", group: "auth" },
	invite_sent: { label: "Was invited", icon: UserPlus, tone: "primary", group: "team" },
	invite_accepted: { label: "Joined the organization", icon: UserRoundCheck, tone: "positive", group: "team" },
	role_changed: { label: "Role changed", icon: UserRoundCog, tone: "primary", group: "team" },
	member_removed: { label: "Was removed", icon: UserMinus, tone: "negative", group: "team" },
	password_changed: { label: "Changed password", icon: KeyRound, tone: "neutral", group: "security" },
	password_reset: { label: "Reset password", icon: KeyRound, tone: "neutral", group: "security" },
	email_changed: { label: "Changed email", icon: Mail, tone: "neutral", group: "security" },
	"2fa_enabled": { label: "Turned on 2FA", icon: ShieldCheck, tone: "positive", group: "security" },
	"2fa_disabled": { label: "Turned off 2FA", icon: ShieldOff, tone: "negative", group: "security" },
	org_updated: { label: "Updated the organization", icon: Building2, tone: "neutral", group: "team" },
};

export const TONE: Record<Tone, string> = {
	positive: "bg-positive/10 text-positive",
	negative: "bg-negative/10 text-negative",
	neutral: "bg-surface-raised text-muted-foreground",
	primary: "bg-primary/10 text-primary",
};

const FILTERS = [
	{ id: "all", label: "All" },
	{ id: "auth", label: "Sign-ins" },
	{ id: "team", label: "Team" },
	{ id: "security", label: "Security" },
] as const;

export function when(iso: string) {
	const d = new Date(iso);
	const s = Math.round((Date.now() - d.getTime()) / 1000);
	if (s < 60) return "just now";
	if (s < 3600) return `${Math.floor(s / 60)} min ago`;
	if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
	return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function ActivityLog({ orgId }: { orgId: string }) {
	const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
	const { data, isLoading, error } = useQuery({
		queryKey: ["activity", orgId],
		queryFn: () => getActivity(orgId, 100),
		refetchInterval: 30_000,
	});

	const rows = useMemo(
		() => (data?.activity ?? []).filter((r) => filter === "all" || ACTIONS[r.action]?.group === filter),
		[data, filter],
	);

	return (
		<section className="rounded-2xl border border-border bg-card">
			<header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
				<div>
					<h2 className="text-sm font-semibold">Activity</h2>
					<p className="mt-0.5 text-xs text-muted-foreground">
						What happened in {data?.organization ?? "your organization"} · refreshes every 30 s
					</p>
				</div>
				<div className="flex rounded-lg border border-border p-0.5" role="group" aria-label="Filter activity">
					{FILTERS.map((f) => (
						<button
							key={f.id}
							type="button"
							aria-pressed={filter === f.id}
							onClick={() => setFilter(f.id)}
							className={`rounded-md px-2.5 py-1 text-xs font-medium ${filter === f.id ? "bg-surface-raised text-foreground" : "text-muted-foreground hover:text-foreground"}`}
						>
							{f.label}
						</button>
					))}
				</div>
			</header>
			<div className="p-2 pt-3">
				{isLoading ? (
					<ul className="flex flex-col gap-2 p-3" aria-busy="true">
						{[0, 1, 2, 3].map((i) => <li key={i} className="h-11 animate-pulse rounded-xl bg-surface-raised" />)}
					</ul>
				) : error ? (
					<p className="p-3 text-sm text-negative">Could not load activity: {(error as Error).message}</p>
				) : rows.length === 0 ? (
					<p className="p-3 text-sm text-muted-foreground">Nothing here yet. Sign-ins, invites and security changes show up as they happen.</p>
				) : (
					<ol className="flex max-h-[28rem] flex-col overflow-y-auto">
						{rows.map((r) => {
							const info = ACTIONS[r.action] ?? { label: r.action, icon: LogIn, tone: "neutral" as Tone };
							return (
								<li key={r.id} className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-surface-raised/60">
									<Identicon seed={r.user_id ?? r.email} size={28} />
									<div className="min-w-0 flex-1">
										<p className="truncate text-sm">
											<span className="font-medium">{r.email}</span>{" "}
											<span className="text-muted-foreground">{info.label.toLowerCase()}</span>
										</p>
										{r.detail && <p className="truncate text-xs text-muted-foreground">{r.detail}</p>}
									</div>
									<span className={`hidden items-center gap-1 rounded-full px-2 py-0.5 text-[11px] sm:inline-flex ${TONE[info.tone]}`}>
										<info.icon className="size-3" aria-hidden="true" />
										{info.label}
									</span>
									<time dateTime={r.created_at} className="w-24 shrink-0 text-right text-xs text-muted-foreground">{when(r.created_at)}</time>
								</li>
							);
						})}
					</ol>
				)}
			</div>
		</section>
	);
}
