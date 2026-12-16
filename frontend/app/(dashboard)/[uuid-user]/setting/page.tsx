"use client";

import { useState } from "react";
import { Identicon } from "@/components/brand/identicon";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, Mail, Lock, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { changeEmail, changePassword, clearToken, deleteMyData, exportMyData, isValidEmail, MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH, MAX_EMAIL_LENGTH } from "@/lib/auth";
import ApiKey from "@/components/settings/apiKey";
import TwoFactor from "@/components/settings/twoFactor";
import SecurityOverview from "@/components/settings/security-overview";
import Privacy from "@/components/settings/privacy";
import Organization from "@/components/settings/organization";
import { PageHeader, PageShell } from "@/components/dashboard/overview/page-header";
import { Building2, KeyRound, ShieldCheck, UserRound, Database, type LucideIcon } from "lucide-react";

type TabId = "profile" | "security" | "organization" | "api" | "privacy";

const TABS: { id: TabId; label: string; icon: LucideIcon; adminOnly?: boolean }[] = [
	{ id: "profile", label: "Profile", icon: UserRound },
	{ id: "security", label: "Security", icon: ShieldCheck },
	{ id: "organization", label: "Organization", icon: Building2 },
	{ id: "api", label: "API key", icon: KeyRound },
	{ id: "privacy", label: "Privacy & data", icon: Database },
];


export default function SettingsProfile() {
	const router = useRouter();
	const [exporting, setExporting] = useState(false);
	const [exportNotice, setExportNotice] = useState("");
	const [exportError, setExportError] = useState("");
	const [deletePassword, setDeletePassword] = useState("");
	const [showDeletePassword, setShowDeletePassword] = useState(false);
	const [confirmDelete, setConfirmDelete] = useState(false);
	const [deleting, setDeleting] = useState(false);
	const [deleteError, setDeleteError] = useState("");
	const queryClient = useQueryClient();
	const { user } = useCurrentUser();
	const [tab, setTab] = useState<TabId>("profile");
	const currentEmail = user?.email ?? "";
	const [newEmail, setNewEmail] = useState("");
	const [emailPassword, setEmailPassword] = useState("");
	const [emailError, setEmailError] = useState("");
	const [emailNotice, setEmailNotice] = useState("");
	const [savingEmail, setSavingEmail] = useState(false);
	const [showEmailPassword, setShowEmailPassword] = useState(false);
	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [passwordError, setPasswordError] = useState("");
	const [passwordNotice, setPasswordNotice] = useState("");
	const [savingPassword, setSavingPassword] = useState(false);
	const [showCurrent, setShowCurrent] = useState(false);
	const [showNew, setShowNew] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);


	async function handleEmailUpdate() {
		setEmailNotice("");

		const email = newEmail.trim();
		if (!isValidEmail(email)) {
			setEmailError("Enter a valid email address.");
			return;
		}

		if (!emailPassword) {
			setEmailError("Enter your current password.");
			return;
		}

		setEmailError("");
		setSavingEmail(true);

		try {
			await changeEmail(email, emailPassword);
			await queryClient.invalidateQueries({ queryKey: ["me"] });
			setEmailNotice("Email changed.");
			setNewEmail("");
			setEmailPassword("");
		} catch (err) {
			setEmailError(err instanceof Error ? err.message : "Something went wrong.");
		} finally {
			setSavingEmail(false);
		}
	}

	async function handlePasswordUpdate() {
		setPasswordNotice("");

		if (!currentPassword) {
			setPasswordError("Enter your current password.");
			return;
		}

		if (newPassword.length < MIN_PASSWORD_LENGTH) {
			setPasswordError(`New password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
			return;
		}

		if (newPassword !== confirmPassword) {
			setPasswordError("Passwords do not match.");
			return;
		}

		setPasswordError("");
		setSavingPassword(true);

		try {
			await changePassword(currentPassword, newPassword);
			clearToken();
			queryClient.clear();
			router.replace("/login");
			return;
		} catch (err) {
			setPasswordError(err instanceof Error ? err.message : "Something went wrong.");
		} finally {
			setSavingPassword(false);
		}
	}

	async function handlexport() {
		setExportError("");
		setExportNotice("");
		setExporting(true);

		try {
			await exportMyData();
			setExportNotice("Your data was downloaded. A receipt was sent to your email.");
		} catch (err) {
			setExportError(err instanceof Error ? err.message : "Something went wrong.");
		} finally { setExporting(false); }
	}

	async function handleDelete() {
		if (!deletePassword) {
			setDeleteError("Enter your current password.");
			return;
		}

		if (!confirmDelete) {
			setConfirmDelete(true);
			setDeleteError("");
			return;
		}

		setDeleteError("");
		setDeleting(true);

		try {
			await deleteMyData(deletePassword);
			queryClient.clear();
			router.replace("/");
		} catch (err) {
			setDeleteError(err instanceof Error ? err.message : "Something went wrong.");
		} finally {
			setDeleting(false);
			setConfirmDelete(false);
		}
	}

	return (
		<PageShell narrow>
			<PageHeader title="Settings" description="Your account, security and organization." />
			<div className="flex flex-col gap-5 md:flex-row md:items-start">
				<nav aria-label="Settings sections" className="flex gap-1 overflow-x-auto md:w-48 md:shrink-0 md:flex-col">
					{TABS.filter((item) => !item.adminOnly || user?.role === "Admin").map((item) => (
						<button
							key={item.id}
							type="button"
							onClick={() => setTab(item.id)}
							aria-current={tab === item.id ? "page" : undefined}
							className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors ${tab === item.id ? "bg-surface-raised font-medium text-foreground" : "text-muted-foreground hover:bg-surface-raised/60 hover:text-foreground"}`}
						>
							<item.icon className={`size-4 ${tab === item.id ? "text-primary" : ""}`} aria-hidden="true" />
							{item.label}
						</button>
					))}
				</nav>
				<div className="flex min-w-0 flex-1 flex-col gap-5">
			{tab === "profile" && (<>
			{/* Profile */}
			<section className="rounded-2xl border border-border bg-card">
				<div className="p-6">
					<h2 className="text-lg font-semibold text-foreground">Profile</h2>

					<p className="text-sm text-muted-foreground">
						Manage your account information.
					</p>

					{/* Avatar */}
					<div className="mt-6 flex items-center gap-4">
						<Identicon seed={user?.id ?? currentEmail} size={64} label="Your avatar" />

						<div>
							<p className="font-medium text-foreground">{currentEmail}</p>

							<p className="text-sm text-muted-foreground">Your account</p>
						</div>
					</div>
				</div>

				<Separator />

				{/* Email */}
				<div className="space-y-4 p-6">
					<div>
						<Label htmlFor="email">Email address</Label>

						<p className="mt-1 text-sm text-muted-foreground">
							This email is used to access your account.
						</p>
					</div>

					<div className="relative">
						<Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

						<Input
							id="email"
							maxLength={MAX_EMAIL_LENGTH}
							type="email"
							placeholder={currentEmail}
							value={newEmail}
							onChange={(e) => setNewEmail(e.target.value)}
							disabled={savingEmail}
							className="h-10 rounded-xl border-border pl-9 pr-10 bg-background text-foreground focus-visible:border-ring"
						/>
					</div>

					{/* Current password, separate from the Password section below */}
					<div className="space-y-2">
						<Label htmlFor="email-password">Current password</Label>

						<div className="relative">
							<Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

							<Input
								id="email-password"
								maxLength={MAX_PASSWORD_LENGTH}
								type={showEmailPassword ? "text" : "password"}
								autoComplete="current-password"
								value={emailPassword}
								onChange={(e) => setEmailPassword(e.target.value)}
								disabled={savingEmail}
								className="h-10 rounded-xl border-border pl-9 pr-10 bg-background text-foreground focus-visible:border-ring"
							/>

							<button
								type="button"
								onClick={() => setShowEmailPassword(!showEmailPassword)}
								className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
							>
								{showEmailPassword ? (
									<EyeOff className="h-4 w-4" />
								) : (
									<Eye className="h-4 w-4" />
								)}
							</button>
						</div>
					</div>

					{emailError && <p role="alert" className="text-sm text-negative">{emailError}</p>}
					{emailNotice && <p role="status" className="text-sm text-positive">{emailNotice}</p>}
					<div className="flex justify-end pt-2 [&_button]:rounded-xl [&_button]:bg-primary [&_button]:text-primary-foreground [&_button]:hover:bg-primary/90">
						<Button onClick={handleEmailUpdate} disabled={savingEmail}>{savingEmail ? "Saving..." : "Change email"}</Button>
					</div>
				</div>
			</section>

			{/* Password */}
			<section className="rounded-2xl border border-border bg-card">
				<div className="p-6">
					<h2 className="text-lg font-semibold text-foreground">Password</h2>

					<p className="text-sm text-muted-foreground">
						Update your password to keep your account secure.
					</p>
				</div>

				<Separator />

				<div className="space-y-5 p-6">
					{/* Current password */}
					<div className="space-y-2">
						<Label htmlFor="current-password">Current password</Label>

						<div className="relative">
							<Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

							<Input
								id="current-password"
								maxLength={MAX_PASSWORD_LENGTH}
								type={showCurrent ? "text" : "password"}
								value={currentPassword}
								onChange={(e) => setCurrentPassword(e.target.value)}
								className="h-10 rounded-xl border-border bg-surface-raised pl-9 pr-10"
							/>

							<button
								type="button"
								onClick={() => setShowCurrent(!showCurrent)}
								className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
							>
								{showCurrent ? (
									<EyeOff className="h-4 w-4" />
								) : (
									<Eye className="h-4 w-4" />
								)}
							</button>
						</div>
					</div>

					{/* New password */}
					<div className="space-y-2">
						<Label htmlFor="new-password">New password</Label>

						<div className="relative">
							<Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

							<Input
								id="new-password"
								maxLength={MAX_PASSWORD_LENGTH}
								type={showNew ? "text" : "password"}
								value={newPassword}
								onChange={(e) => setNewPassword(e.target.value)}
								className="h-10 rounded-xl border-border pl-9 pr-10 bg-background text-foreground focus-visible:border-ring"
							/>

							<button
								type="button"
								onClick={() => setShowNew(!showNew)}
								className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
							>
								{showNew ? (
									<EyeOff className="h-4 w-4" />
								) : (
									<Eye className="h-4 w-4" />
								)}
							</button>
						</div>
					</div>

					{/* Confirm password */}
					<div className="space-y-2">
						<Label htmlFor="confirm-password">Confirm new password</Label>

						<div className="relative">
							<Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

							<Input
								id="confirm-password"
								maxLength={MAX_PASSWORD_LENGTH}
								type={showConfirm ? "text" : "password"}
								value={confirmPassword}
								onChange={(e) => setConfirmPassword(e.target.value)}
								className="h-10 rounded-xl border-border pl-9 pr-10 bg-background text-foreground focus-visible:border-ring"
							/>

							<button
								type="button"
								onClick={() => setShowConfirm(!showConfirm)}
								className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
							>
								{showConfirm ? (
									<EyeOff className="h-4 w-4" />
								) : (
									<Eye className="h-4 w-4" />
								)}
							</button>
						</div>
					</div>
					{passwordError && <p role="alert" className="text-sm text-negative">{passwordError}</p>}
					{passwordNotice && <p role="status" className="text-sm text-positive">{passwordNotice}</p>}
					<div className="flex justify-end pt-2 [&_button]:rounded-xl [&_button]:bg-primary [&_button]:text-primary-foreground [&_button]:hover:bg-primary/90">
						<Button onClick={handlePasswordUpdate} disabled={savingPassword}>{savingPassword ? "Saving..." : "Update password"}

						</Button>
					</div>
				</div>
			</section>

			</>)}

			{tab === "organization" && user && <Organization orgId={user.org_id} isAdmin={user.role === "Admin"} />}

			{tab === "security" && user && (<>
				<SecurityOverview twoFactorOn={!!user.is_2fa_enabled} />
				<TwoFactor enabled={!!user.is_2fa_enabled} />
			</>)}

			{tab === "privacy" && <Privacy email={currentEmail} />}
			{tab === "api" && user && <ApiKey orgId={user.org_id} />}
				</div>
			</div>
		</PageShell>
	);
}