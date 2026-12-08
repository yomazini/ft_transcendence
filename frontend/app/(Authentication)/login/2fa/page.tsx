"use client"

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthLayout } from "@/components/auth/auth-layout";
import { OtpInput } from "@/components/auth/otp-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { saveToken, verifyTwoFactor, recoverTwoFactor, homePath } from "@/lib/auth";

const RECOVERY_PATTERN = /^[A-Za-z0-9]{5}-?[A-Za-z0-9]{5}$/;

export default function TwoFactorPage() {

    const router = useRouter();
    const [token, setToken] = useState<string>("");
    const [remember, setRemember] = useState<boolean>(false);
    const [code, setCode] = useState<string>("");
    const [useRecovery, setUseRecovery] = useState<boolean>(false);
    const [recoveryCode, setRecoveryCode] = useState<string>("");
    const [error, setError] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        const params = new URLSearchParams(window.location.hash.slice(1));
        const two_factor_token = params.get("two_factor_token");
        if (!two_factor_token) {
            router.replace("/login");
            return;
        }
        setToken(two_factor_token);
        setRemember(params.get("remember") === "1");
        history.replaceState(null, "", "/login/2fa");
    }, [router])

    function switchMode() {
        setUseRecovery(!useRecovery);
        setCode("");
        setRecoveryCode("");
        setError("");
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        if (!useRecovery && !/^\d{6}$/.test(code)) {
            setError("Enter the 6-digit code from your authenticator app.");
            return;
        }
        if (useRecovery && !RECOVERY_PATTERN.test(recoveryCode.trim())) {
            setError("Enter one of your recovery codes, like ABCDE-23456.");
            return;
        }
        setLoading(true);
        try {
            const { access_token, user } = useRecovery
                ? await recoverTwoFactor(token, recoveryCode.trim())
                : await verifyTwoFactor(token, code);
            saveToken(access_token, remember);
            router.replace(homePath(user.id));
        } catch (err) {
            const message = err instanceof Error ? err.message : "Something went wrong.";
            if (message.includes("2fa token")) {
                setToken("");
                setError("Your session expired or had too many wrong codes. Log in again.");
            } else {
                setError(message);
            }
            setCode("");
            setRecoveryCode("");
        } finally {
            setLoading(false);
        }
    }

    const ready = useRecovery ? RECOVERY_PATTERN.test(recoveryCode.trim()) : code.length === 6;

    return (
        <AuthLayout>
            <AuthCard>
                <AuthHeader
                    title="Two-factor authentication"
                    description={useRecovery
                        ? "Enter one of the recovery codes you saved when you turned on 2FA. Each code works once."
                        : "Open your authenticator app and enter the 6-digit code for InsightFlow."}
                />
                <form className="space-y-6" onSubmit={handleSubmit} noValidate>
                    <div className="space-y-2">
                        {useRecovery ? (
                            <>
                                <Label htmlFor="recovery-code">Recovery code</Label>
                                <Input
                                    id="recovery-code"
                                    value={recoveryCode}
                                    onChange={(e) => setRecoveryCode(e.target.value.toUpperCase())}
                                    placeholder="ABCDE-23456"
                                    autoComplete="one-time-code"
                                    spellCheck={false}
                                    maxLength={11}
                                    className="font-mono tracking-widest"
                                    disabled={loading || !token}
                                    autoFocus
                                />
                            </>
                        ) : (
                            <>
                                <Label htmlFor="code">Authentication code</Label>
                                <OtpInput
                                    id="code"
                                    value={code}
                                    onChange={setCode}
                                    disabled={loading || !token}
                                    autoFocus
                                />
                            </>
                        )}
                    </div>
                    {error && (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    )}

                    <Button type="submit" className="w-full" size="lg" disabled={loading || !token || !ready}>
                        {loading ? "Verifying..." : "Verify"}
                    </Button>
                </form>
                <p className="text-center text-sm text-muted-foreground">
                    {useRecovery ? "Have your phone? " : "Lost access to your app? "}
                    <button type="button" onClick={switchMode} className="text-primary hover:underline" disabled={!token}>
                        {useRecovery ? "Use the 6-digit code" : "Use a recovery code"}
                    </button>
                    {" · "}
                    <Link href="/login" className="text-primary hover:underline">
                        Back to login
                    </Link>
                </p>
            </AuthCard>
        </AuthLayout>
    );
}
