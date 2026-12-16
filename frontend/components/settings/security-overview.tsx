"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Clock, History, LogOut, MonitorSmartphone, ShieldCheck, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getMyActivity, getTokenExp, logout } from "@/lib/auth";
import { ACTIONS, TONE, when } from "@/components/members/activity-log";

const WEEK = 7 * 24 * 3600 * 1000;

function Check({ ok, warn, title, text }: { ok: boolean; warn?: boolean; title: string; text: string }) {
	const Icon = ok ? CheckCircle2 : warn ? AlertTriangle : XCircle;
	const tone = ok ? "text-positive" : warn ? "text-warning" : "text-negative";
	return (
		<li className="flex gap-3 py-3 first:pt-0 last:pb-0">
			<Icon className={`mt-0.5 size-5 shrink-0 ${tone}`} aria-hidden="true" />
			<div>
				<p className="text-sm font-medium">{title}</p>
				<p className="text-sm text-muted-foreground">{text}</p>
			</div>
		</li>
	);
}

function Ring({ value, total }: { value: number; total: number }) {
	const pct = total ? value / total : 0;
	const color = pct === 1 ? "var(--positive)" : pct >= 0.5 ? "var(--warning)" : "var(--negative)";
	return (
		<div className="relative size-20 shrink-0">
			<svg viewBox="0 0 40 40" className="size-20 -rotate-90" aria-hidden="true">
				<circle cx="20" cy="20" r="16" fill="none" stroke="var(--surface-raised)" strokeWidth="4" />
				<circle cx="20" cy="20" r="16" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${pct * 100.5} 100.5`} />
			</svg>
			<p className="absolute inset-0 flex items-center justify-center font-mono text-lg font-medium">{value}/{total}</p>
		</div>
	);
}

export default function SecurityOverview({ twoFactorOn }: { twoFactorOn: boolean }) {
	const router = useRouter();
	const queryClient = useQueryClient();
	const [signingOut, setSigningOut] = useState(false);
	const [now, setNow] = useState(() => Date.now());
	const { data: events = [], isLoading, isError } = useQuery({ queryKey: ["my-activity"], queryFn: () => getMyActivity(15) });

	useEffect(() => {
		const timer = setInterval(() => setNow(Date.now()), 60_000);
		return () => clearInterval(timer);
	}, []);

	const exp = getTokenExp();
	const minutesLeft = exp ? Math.max(0, Math.round((exp * 1000 - now) / 60000)) : null;
	const failedThisWeek = events.filter((e) => e.action === "login_failed" && now - new Date(e.created_at).getTime() < WEEK).length;
	const usedRecoveryCode = events.some((e) => e.action === "login_recovery_code" && now - new Date(e.created_at).getTime() < WEEK);

	const checks = [
		{ ok: twoFactorOn, title: twoFactorOn ? "Two-factor sign-in is on" : "Two-factor sign-in is off", text: twoFactorOn ? "A code from your phone is needed after your password." : "Turn it on below so a stolen password is not enough to get in." },
		{ ok: !isError && failedThisWeek === 0, warn: failedThisWeek > 0 && failedThisWeek < 5, title: failedThisWeek ? `${failedThisWeek} failed sign-in${failedThisWeek === 1 ? "" : "s"} this week` : "No failed sign-ins this week", text: failedThisWeek ? "If this was not you, change your password." : "Nobody tried a wrong password on your account." },
		{ ok: !usedRecoveryCode, warn: usedRecoveryCode, title: usedRecoveryCode ? "A recovery code was used this week" : "Recovery codes untouched", text: usedRecoveryCode ? "Each code works once. Generate new ones below if you are running low." : "Keep them somewhere safe, away from your phone." },
	];
	const score = checks.filter((c) => c.ok).length;

	async function signOut() {
		setSigningOut(true);
		await logout();
		queryClient.clear();
		router.replace("/login");
	}

	return (
		<>
			<section className="grid overflow-hidden rounded-2xl border border-border bg-card md:grid-cols-[1.4fr_1fr]">
				<div className="p-6">
					<div className="flex items-center gap-4">
						<Ring value={score} total={checks.length} />
						<div>
							<h2 className="text-lg font-semibold">Account protection</h2>
							<p className="text-sm text-muted-foreground">
								{score === checks.length ? "Everything looks good." : "A few things to look at below."}
							</p>
						</div>
					</div>
					<ul className="mt-6 divide-y divide-border">
						{checks.map((c) => <Check key={c.title} {...c} />)}
					</ul>
				</div>

				<div className="flex flex-col border-t border-border bg-surface/40 p-6 md:border-l md:border-t-0">
					<p className="flex items-center gap-2 text-sm font-semibold"><MonitorSmartphone className="size-4 text-primary" aria-hidden="true" />This session</p>
					<dl className="mt-4 space-y-3 text-sm">
						<div className="flex justify-between gap-3">
							<dt className="text-muted-foreground">Signed in on</dt>
							<dd>This browser</dd>
						</div>
						<div className="flex justify-between gap-3">
							<dt className="text-muted-foreground">Ends</dt>
							<dd className="flex items-center gap-1.5 font-mono">
								<Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
								{minutesLeft === null ? "—" : minutesLeft < 60 ? `in ${minutesLeft} min` : `in ${Math.floor(minutesLeft / 60)} h ${minutesLeft % 60} min`}
							</dd>
						</div>
					</dl>
					<p className="mt-4 text-xs text-muted-foreground">You are signed out automatically when the session ends. Signing out here ends every session of your account, on all browsers and devices, so use it if you think someone else is signed in.</p>
					<Button variant="outline" onClick={signOut} disabled={signingOut} className="mt-6 w-full rounded-xl">
						<LogOut className="size-4" />{signingOut ? "Signing out…" : "Sign out everywhere"}
					</Button>
				</div>
			</section>

			<section className="rounded-2xl border border-border bg-card p-6">
				<div className="flex items-center gap-2">
					<History className="size-4 text-primary" aria-hidden="true" />
					<h2 className="text-lg font-semibold">Recent security events</h2>
				</div>
				<p className="mt-1 text-sm text-muted-foreground">Sign-ins and changes to your account. Only you and your organization&apos;s admins can see them.</p>

				{isLoading ? (
					<div className="mt-5 space-y-2" aria-busy="true">
						{[0, 1, 2].map((i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-surface-raised" />)}
					</div>
				) : isError ? (
					<p role="alert" className="mt-5 text-sm text-negative">Could not load your security events.</p>
				) : events.length === 0 ? (
					<p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground"><ShieldCheck className="size-4" aria-hidden="true" />Nothing recorded yet.</p>
				) : (
					<ol className="mt-5 divide-y divide-border">
						{events.map((e) => {
							const meta = ACTIONS[e.action] ?? { label: e.action.replace(/_/g, " "), icon: History, tone: "neutral" as const };
							const Icon = meta.icon;
							return (
								<li key={e.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
									<span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${TONE[meta.tone]}`}>
										<Icon className="size-4" aria-hidden="true" />
									</span>
									<div className="min-w-0 flex-1">
										<p className="text-sm font-medium">{meta.label}</p>
										{e.detail && <p className="truncate text-xs text-muted-foreground">{e.detail}</p>}
									</div>
									<time dateTime={e.created_at} title={new Date(e.created_at).toLocaleString()} className="shrink-0 text-xs text-muted-foreground">{when(e.created_at)}</time>
								</li>
							);
						})}
					</ol>
				)}
			</section>
		</>
	);
}
