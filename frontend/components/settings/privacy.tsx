"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Bot, Building2, Database, Download, Eye, EyeOff, FileJson, Globe, HardDrive, History, Lock, Mail, Trash2, UserRound, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { deleteMyData, exportMyData, MAX_PASSWORD_LENGTH } from "@/lib/auth";

const STORED: { icon: LucideIcon; title: string; text: string }[] = [
	{ icon: UserRound, title: "Your account", text: "Email, password (stored only as a one-way hash), sign-up date and, if you use it, your 2FA secret." },
	{ icon: Building2, title: "Your organization", text: "Its name, description, members and their roles, and the plan you pay for." },
	{ icon: Database, title: "Analyses", text: "The public Reddit comments each analysis collected, their mood scores and the reports written from them." },
	{ icon: History, title: "Security log", text: "Sign-ins and account changes, so you and your admins can spot anything unusual." },
];

const SHARED: { icon: LucideIcon; title: string; text: string }[] = [
	{ icon: Globe, title: "Reddit", text: "We only read public posts and comments. Nothing is ever posted under your name." },
	{ icon: Bot, title: "AI model (via OpenRouter)", text: "Collected comments and your organization description are sent to write the report. Your email and password never are." },
	{ icon: Mail, title: "Email provider", text: "Your email address, to send invites, password resets and data receipts." },
];

const BROWSER = [
	"Your sign-in token, in local or session storage depending on “Remember me”",
	"Your light or dark theme choice",
	"Chat history per analysis, cleared when you close the tab",
];

function Card({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
	return (
		<section className="rounded-2xl border border-border bg-card p-6">
			<h2 className="text-lg font-semibold">{title}</h2>
			{description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
			<div className="mt-5">{children}</div>
		</section>
	);
}

export default function Privacy({ email }: { email: string }) {
	const router = useRouter();
	const queryClient = useQueryClient();
	const [exporting, setExporting] = useState(false);
	const [exportNotice, setExportNotice] = useState("");
	const [exportError, setExportError] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [confirmText, setConfirmText] = useState("");
	const [deleting, setDeleting] = useState(false);
	const [deleteError, setDeleteError] = useState("");
	const canDelete = password.length > 0 && confirmText.trim().toLowerCase() === "delete";

	async function handleExport() {
		setExportError("");
		setExportNotice("");
		setExporting(true);
		try {
			await exportMyData();
			setExportNotice(`Downloaded. A receipt was sent to ${email}.`);
		} catch (err) {
			setExportError(err instanceof Error ? err.message : "Something went wrong.");
		} finally {
			setExporting(false);
		}
	}

	async function handleDelete() {
		if (!canDelete) return;
		setDeleteError("");
		setDeleting(true);
		try {
			await deleteMyData(password);
			queryClient.clear();
			router.replace("/");
		} catch (err) {
			setDeleteError(err instanceof Error ? err.message : "Something went wrong.");
			setDeleting(false);
		}
	}

	return (
		<>
			<Card title="What we store about you" description="Kept until you delete your account. We do not sell it, and there are no ads or tracking cookies.">
				<ul className="grid gap-3 sm:grid-cols-2">
					{STORED.map((s) => (
						<li key={s.title} className="flex gap-3 rounded-xl border border-border p-4">
							<span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-raised"><s.icon className="size-4 text-primary" aria-hidden="true" /></span>
							<div>
								<p className="text-sm font-medium">{s.title}</p>
								<p className="mt-0.5 text-sm text-muted-foreground">{s.text}</p>
							</div>
						</li>
					))}
				</ul>
			</Card>

			<Card title="Who else sees your data" description="Only the services RedditLens needs to work.">
				<ul className="divide-y divide-border">
					{SHARED.map((s) => (
						<li key={s.title} className="flex gap-3 py-3 first:pt-0 last:pb-0">
							<s.icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
							<div>
								<p className="text-sm font-medium">{s.title}</p>
								<p className="text-sm text-muted-foreground">{s.text}</p>
							</div>
						</li>
					))}
				</ul>
				<div className="mt-5 rounded-xl bg-surface-raised p-4">
					<p className="flex items-center gap-2 text-sm font-medium"><HardDrive className="size-4" aria-hidden="true" />Saved in this browser only</p>
					<ul className="mt-2 list-disc space-y-1 pl-6 text-sm text-muted-foreground">
						{BROWSER.map((b) => <li key={b}>{b}</li>)}
					</ul>
				</div>
			</Card>

			<Card title="Export my data" description="Your right of access under the GDPR (article 15).">
				<div className="flex flex-col gap-4 sm:flex-row sm:items-center">
					<span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface-raised"><FileJson className="size-5 text-primary" aria-hidden="true" /></span>
					<p className="flex-1 text-sm text-muted-foreground">A JSON file with your account, your role, your organization and your security log. We email you a receipt each time.</p>
					<Button variant="outline" onClick={handleExport} disabled={exporting} className="rounded-xl">
						<Download className="size-4" />{exporting ? "Preparing…" : "Download my data"}
					</Button>
				</div>
				{exportError && <p role="alert" className="mt-3 text-sm text-negative">{exportError}</p>}
				{exportNotice && <p role="status" className="mt-3 text-sm text-positive">{exportNotice}</p>}
			</Card>

			<section className="rounded-2xl border border-negative/40 bg-card p-6">
				<h2 className="flex items-center gap-2 text-lg font-semibold text-negative"><Trash2 className="size-4" aria-hidden="true" />Delete my account</h2>
				<p className="mt-1 text-sm text-muted-foreground">Your right to erasure (GDPR article 17). This cannot be undone.</p>
				<ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
					<li>Your account and sign-in methods are removed right away.</li>
					<li>If you are the only member, your organization, its analyses and reports are deleted too.</li>
					<li>If you are the last admin of a team, make someone else admin first.</li>
				</ul>

				<div className="mt-5 grid gap-4 sm:grid-cols-2">
					<div className="space-y-2">
						<Label htmlFor="delete-password">Current password</Label>
						<div className="relative">
							<Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
							<Input
								id="delete-password"
								maxLength={MAX_PASSWORD_LENGTH}
								type={showPassword ? "text" : "password"}
								autoComplete="current-password"
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								disabled={deleting}
								className="h-10 rounded-xl bg-background pl-9 pr-10"
							/>
							<button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
								{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
							</button>
						</div>
					</div>
					<div className="space-y-2">
						<Label htmlFor="delete-confirm">Type <span className="font-mono">delete</span> to confirm</Label>
						<Input id="delete-confirm" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} disabled={deleting} autoComplete="off" className="h-10 rounded-xl bg-background font-mono" />
					</div>
				</div>

				{deleteError && <p role="alert" className="mt-3 text-sm text-negative">{deleteError}</p>}

				<div className="mt-5 flex flex-wrap items-center justify-between gap-3">
					<p className="text-xs text-muted-foreground">
						Read the full <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">privacy policy</Link> and <Link href="/terms" className="underline underline-offset-2 hover:text-foreground">terms</Link>.
					</p>
					<Button variant="destructive" onClick={handleDelete} disabled={!canDelete || deleting} className="rounded-xl">
						<Trash2 className="size-4" />{deleting ? "Deleting…" : "Delete my account"}
					</Button>
				</div>
			</section>
		</>
	);
}
