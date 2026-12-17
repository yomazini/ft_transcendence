"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { AuthCard } from "@/components/auth/auth-card";
import { AuthFooter } from "@/components/auth/auth-footer";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthLayout } from "@/components/auth/auth-layout";
import { PasswordInput } from "@/components/auth/password-input";
import { SocialLogin } from "@/components/auth/social-login";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { login, saveToken, homePath, isValidEmail, MAX_EMAIL_LENGTH, MAX_PASSWORD_LENGTH } from "@/lib/auth";

import { RedirectIfLoggedIn } from "@/components/auth/redirect-if-logged-in";

const OAUTH_ERRORS: Record<string, string> = {
	"42": "Sign-in with 42 was cancelled or failed. Try again.",
	google: "Sign-in with Google was cancelled or failed. Try again.",
	google_disabled: "Google sign-in is not set up yet. Use your email or 42.",
	google_unverified: "Your Google email is not verified. Verify it with Google, or sign in with your email.",
	google_mismatch: "This email is already linked to a different Google account.",
};

export default function LoginPage() {
	const router = useRouter();

	const [email, setEmail] = useState<string>("");
	const [password, setPassword] = useState<string>("");
	const [remember, setRemember] = useState<boolean>(false);
	const [error, setError] = useState<string>("");
	const [loading, setLoading] = useState<boolean>(false);

	useEffect(() => {
		const code = new URLSearchParams(window.location.search).get("error");
		if (code && OAUTH_ERRORS[code]) setError(OAUTH_ERRORS[code]);
	}, []);

	async function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();

		setError("");
		if (!email.trim() || !password) {
			setError("Enter your email and password.");
			return;
		}
		if (!isValidEmail(email.trim())) {
			setError("Enter a valid email address.");
			return;
		}
		setLoading(true);

		try {
			const result = await login(email.trim(), password);
			if ('two_factor_required' in result) {
				router.replace(`/login/2fa#two_factor_token=${result.two_factor_token}&remember=${remember ? 1 : 0}`)
				return;
			}
			saveToken(result.access_token, remember);
			router.replace(homePath(result.user.id));
		} catch (err) {
			setError(err instanceof Error ? err.message : "Something went wrong.");
		} finally {
			setLoading(false);
		}
	}

	return (
		<AuthLayout>
			<RedirectIfLoggedIn />
			<AuthCard>
				<AuthHeader
					title="Welcome Back"
					description="Sign in to your RedditLens account to continue."
				/>
				<form className="space-y-6" onSubmit={handleSubmit} noValidate>
					{/* email */}
					<div className="space-y-2">
						<Label htmlFor="email">Email Address</Label>
						<Input
							id="email"
							maxLength={MAX_EMAIL_LENGTH}
							name="email"
							type="email"
							placeholder="john@example.com"
							autoComplete="email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							disabled={loading}
							required
						/>
					</div>
					{/* Password */}
					<div className="space-y-2">
						<div className="flex items-center justify-between">
							<Label htmlFor="password">Password</Label>
							<Link
								href="/forgot-password"
								className="text-sm text-primary hover:underline"
							>
								Forgot password?
							</Link>
						</div>
						<PasswordInput
							id="password"
							maxLength={MAX_PASSWORD_LENGTH}
							name="password"
							placeholder="••••••••"
							autoComplete="current-password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							disabled={loading}
							required
						/>
					</div>
					{/* Remember */}
					<div className="flex items-center space-x-2">
						<Checkbox
							id="remember"
							checked={remember}
							onCheckedChange={(checked) => setRemember(checked)}
							disabled={loading}
						/>
						<Label htmlFor="remember" className="font-normal">
							Remember me
						</Label>
					</div>
					{error && (
						<p role="alert" className="text-sm text-destructive">
							{error}
						</p>
					)}
					{/* Submit */}
					<Button type="submit" className="w-full" size="lg" disabled={loading}>
						{loading ? "Signing in..." : "Sign In"}
					</Button>
				</form>
				<SocialLogin />
				<AuthFooter
					text="Don't have an account?"
					linkText="Create one"
					href="/register"
				/>
			</AuthCard>
		</AuthLayout>
	);
}
