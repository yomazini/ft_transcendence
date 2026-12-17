"use client";
import { Sparkles } from "lucide-react";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthLayout } from "@/components/auth/auth-layout";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { type AuthResponse, saveToken, MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH, MAX_ORG_NAME_LENGTH, homePath } from "@/lib/auth";
import { PasswordInput } from "@/components/auth/password-input";

const MIN_ORG_DESCRIPTION_CHARS = 100;
const MAX_ORG_DESCRIPTION_CHARS = 200;

type Props = {
	provider: string;
	complete: (signupToken: string, orgName: string, orgDescription: string, password: string) => Promise<AuthResponse>;
};

export function OAuthCompletePage({ provider, complete }: Props) {
	const router = useRouter();

	const [signupToken, setSignupToken] = useState<string>("");
	const [orgName, setOrgName] = useState<string>("");
	const [orgDescription, setOrgDescription] = useState<string>("");
	const [password, setPassword] = useState<string>("");
	const [confirmPassword, setConfirmPassword] = useState<string>("");
	const [terms, setTerms] = useState<boolean>(false);
	const [error, setError] = useState<string>("");
	const [loading, setLoading] = useState<boolean>(false);

	useEffect(() => {
		const token = new URLSearchParams(window.location.hash.slice(1)).get("signup_token");
		if (!token) {
			router.replace("/login");
			return;
		}
		setSignupToken(token);
	}, [router]);

	function validate(): string {
		if (!orgName.trim()) return "Enter your organization name.";
		if (orgDescription.trim().length < MIN_ORG_DESCRIPTION_CHARS) {
			return `Describe your organization in at least ${MIN_ORG_DESCRIPTION_CHARS} characters.`;
		}
		if (password.length < MIN_PASSWORD_LENGTH) {
			return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
		}
		if (password !== confirmPassword) return "Passwords do not match.";
		if (!terms) return "You must accept the Terms of Service and Privacy Policy.";
		return "";
	}

	async function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();

		const problem = validate();
		if (problem) {
			setError(problem);
			return;
		}

		setError("");
		setLoading(true);
		try {
			const { access_token, user } = await complete(
				signupToken,
				orgName.trim(),
				orgDescription.trim(),
				password,
			);
			saveToken(access_token, true);
			router.replace(homePath(user.id));
		} catch (err) {
			setError(err instanceof Error ? err.message : "Something went wrong.");
		} finally {
			setLoading(false);
		}
	}

	return (
		<AuthLayout>
			<AuthCard>
				<AuthHeader
					title="One Last Step"
					description={`Tell us about your organization to finish signing up with ${provider}.`}
				/>
				<form className="space-y-6" onSubmit={handleSubmit} noValidate>
					<div className="space-y-2">
						<Label htmlFor="orgName">
							Organization Name
						</Label>
						<Input
							id="orgName"
							maxLength={MAX_ORG_NAME_LENGTH}
							name="orgName"
							placeholder="Acme Inc."
							autoComplete="organization"
							value={orgName}
							onChange={(e) => setOrgName(e.target.value)}
							disabled={loading}
							required
						/>
					</div>
					<div className="space-y-2">
						<div className="flex items-center justify-between">
							<Label htmlFor="orgDescription">
								Organization Description
							</Label>
							<span aria-live="polite" className="text-xs font-medium text-muted-foreground">
								{orgDescription.length}/{MAX_ORG_DESCRIPTION_CHARS}
							</span>
						</div>
						<p className="flex items-start gap-1.5 text-xs text-muted-foreground"><Sparkles className="mt-px size-3.5 shrink-0 text-primary" aria-hidden="true" />Describe what you sell and who your customers are. RedditLens uses this to tailor every report to your business.</p>
						<Textarea
							id="orgDescription"
							name="orgDescription"
							placeholder="e.g. We help small teams turn customer feedback into weekly action items..."
							rows={10}
							maxLength={MAX_ORG_DESCRIPTION_CHARS}
							value={orgDescription}
							onChange={(e) => setOrgDescription(e.target.value)}
							disabled={loading}
							required
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="password">Password</Label>
						<PasswordInput
							id="password"
							maxLength={MAX_PASSWORD_LENGTH}
							name="password"
							placeholder="••••••••"
							autoComplete="new-password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							disabled={loading}
							required
						/>
					</div>
					<div className="space-y-2">
						<Label htmlFor="confirmPassword">Confirm Password</Label>
						<PasswordInput
							id="confirmPassword"
							maxLength={MAX_PASSWORD_LENGTH}
							name="confirmPassword"
							placeholder="••••••••"
							autoComplete="new-password"
							value={confirmPassword}
							onChange={(e) => setConfirmPassword(e.target.value)}
							disabled={loading}
							required
						/>
					</div>
					<div className="flex items-start space-x-2">
						<Checkbox
							id="terms"
							className="mt-1"
							checked={terms}
							onCheckedChange={(checked) => setTerms(checked)}
							disabled={loading}
						/>
						<Label
							htmlFor="terms"
							className="block font-normal leading-6"
						>
							I agree to the{" "}
							<Link
								href="/terms"
								className="text-primary hover:underline"
							>
								Terms of Service
							</Link>{" "}
							and{" "}
							<Link
								href="/privacy"
								className="text-primary hover:underline"
							>
								Privacy Policy
							</Link>
							.
						</Label>
					</div>
					{error && (
						<p role="alert" className="text-sm text-destructive">
							{error}
						</p>
					)}
					<Button
						type="submit"
						className="w-full"
						size="lg"
						disabled={loading || !signupToken}
					>
						{loading ? "Creating account..." : "Finish Signup"}
					</Button>
				</form>
			</AuthCard>
		</AuthLayout>
	);
}
