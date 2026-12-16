
"use client";
import { Check, Copy, Eye, EyeOff, KeyRound } from "lucide-react";
import { useEffect, useState } from "react";
import { getApiKey, createApiKey, revokeApiKey, type ApiKeyInfo } from "@/lib/api/apiKey";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default function ApiKey({ orgId }: { orgId: string }) {
    const [info, setInfo] = useState<ApiKeyInfo | null>(null);
    const [apiKey, setApiKey] = useState("");
    const [show, setShow] = useState(false);
    const [copied, setCopied] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        getApiKey(orgId)
            .then((res) => setInfo(res.key))
            .catch((err) => setError(err.message));
    }, [orgId]);

    async function copy(value: string) {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setError("Could not copy the key, please copy it manually.");
        }
    }

    async function handleGenerate() {
        setError("");
        setShow(false);
        setLoading(true);

        try {
            const { key, ...rest } = await createApiKey(orgId);
            setApiKey(key);
            setInfo({ ...rest, last_used_at: null });
            copy(key);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

    async function handleRevoke() {
        if (!window.confirm("Revoke this API key?")) return;

        setError("");
        setLoading(true);

        try {
            await revokeApiKey(orgId);
            setInfo(null);
            setApiKey("");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-primary" />
                <h2 className="font-semibold text-foreground">
                    API key
                </h2>
            </div>

            <p className="mt-1 text-sm text-muted-foreground">
                Your key is copied when you generate it and can't be shown again later.
                {" "}
                <a
                    href="/api/docs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary hover:text-primary hover:underline"
                >
                    View API Documentation
                </a>
            </p>

            <Separator className="my-6" />

            <div className="space-y-4">
                {info && (
                    <div className="rounded-xl border border-border bg-surface-raised p-4">
                        <p className="font-mono font-bold text-foreground">
                            {info.prefix}••••••••
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Created {new Date(info.created_at).toLocaleDateString()}
                        </p>
                    </div>
                )}

                {apiKey && (
                    <div className="space-y-2">
                        <Label
                            htmlFor="api-key"
                            className="text-foreground"
                        >
                            Your new API key
                        </Label>

                        <div className="relative">
                            <Input
                                id="api-key"
                                type={show ? "text" : "password"}
                                value={apiKey}
                                readOnly
                                className="rounded-xl border-border bg-background pr-20 font-mono text-foreground focus-visible:border-ring"
                            />

                            <div className="absolute right-3 top-1/2 flex -translate-y-1/2 gap-3 text-muted-foreground">
                                <button
                                    type="button"
                                    onClick={() => setShow(!show)}
                                    className="transition-colors hover:text-primary"
                                >
                                    {show ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => copy(apiKey)}
                                    className="transition-colors hover:text-primary"
                                >
                                    {copied ? (
                                        <Check className="h-4 w-4 text-primary" />
                                    ) : (
                                        <Copy className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {error && (
                    <p className="text-sm text-negative">
                        {error}
                    </p>
                )}

                <div className="flex justify-end">
                    {info ? (
                        <Button
                            variant="outline"
                            onClick={handleRevoke}
                            disabled={loading}
                            className="rounded-xl border-negative/30 bg-card px-5 font-medium text-negative transition-colors hover:border-negative/30 hover:bg-negative/10 hover:text-negative"
                        >
                            <span>
                                {loading ? "Revoking..." : "Revoke key"}
                            </span>
                        </Button>
                    ) : (
                        <Button
                            onClick={handleGenerate}
                            disabled={loading}
                            className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-5 font-medium shadow-sm transition-all hover:shadow-md"
                        >
                            <span>
                                {loading ? "Generating..." : "Generate API key"}
                            </span>
                        </Button>
                    )}
                </div>
            </div>
        </section>
    );
}
