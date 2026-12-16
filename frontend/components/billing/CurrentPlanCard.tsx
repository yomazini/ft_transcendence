"use client";

import { useState } from "react";
import { ArrowDown, CalendarDays, Loader2, TriangleAlert } from "lucide-react";
import { type Billing, deleteSubscription } from "@/lib/api/billing";
import { formatAmount, formatDate } from "@/lib/billing/utils";
import { PLANS } from "@/lib/billing/plans";
import { toast } from "@/lib/notify";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { StatusBadge } from "./StatusBadge";

function Seats({ used, total }: { used: number; total: number }) {
    const shown = Math.min(total, 20);
    return (
        <div className="flex flex-wrap gap-1.5" aria-hidden="true">
            {Array.from({ length: shown }, (_, i) => (
                <span
                    key={i}
                    className={`h-6 w-4 rounded-[5px] ${i < used ? "bg-primary" : "border border-dashed border-border bg-surface-raised"}`}
                />
            ))}
        </div>
    );
}

function UsageRow({ label, value, children }: { label: string; value: string; children?: React.ReactNode }) {
    return (
        <div className="py-4 first:pt-0 last:pb-0">
            <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="font-mono text-sm">{value}</p>
            </div>
            {children && <div className="mt-3">{children}</div>}
        </div>
    );
}

export default function CurrentPlanCard({ billinginfo, onCancelledPlan }: { billinginfo: Billing | null; onCancelledPlan: () => Promise<void> }) {
    const [canceling, setCanceling] = useState(false);

    if (!billinginfo) return null;

    const plan = PLANS.find((p) => p.id === billinginfo.plan) ?? PLANS[0];
    const paid = billinginfo.status === "Active";
    const free = Math.max(0, billinginfo.max_users - billinginfo.member_count);

    async function handleCancel() {
        setCanceling(true);
        try {
            const result = await deleteSubscription();
            await onCancelledPlan();
            toast.success(result.message);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Unable to cancel subscription.");
        } finally {
            setCanceling(false);
        }
    }

    return (
        <section className="grid overflow-hidden rounded-2xl border border-border bg-card md:grid-cols-[1.1fr_1fr]">
            <div className="flex flex-col p-6 sm:p-8">
                <div className="flex items-center gap-2">
                    <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">Your plan</p>
                    <StatusBadge status={billinginfo.status} />
                </div>
                <h2 className="mt-3 text-4xl font-semibold tracking-tight">{billinginfo.plan}</h2>
                <p className="mt-2 text-muted-foreground">{plan.description}</p>

                <p className="mt-6">
                    <span className="font-mono text-3xl font-medium">{formatAmount(billinginfo.price_cents, "USD")}</span>
                    <span className="text-sm text-muted-foreground"> / month</span>
                </p>

                {billinginfo.subscription_end && (
                    <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                        <CalendarDays className="size-4" aria-hidden="true" />
                        {paid ? "Renews on" : "Access until"} {formatDate(billinginfo.subscription_end)}
                    </p>
                )}

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-8">
                    <a href="#plans" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                        {paid ? "Change plan" : "Upgrade"} <ArrowDown className="size-4" aria-hidden="true" />
                    </a>
                    {paid && (
                        <Dialog>
                            <DialogTrigger render={
                                <Button variant="ghost" disabled={canceling} className="text-muted-foreground hover:text-negative">
                                    {canceling ? <><Loader2 className="size-4 animate-spin" />Canceling…</> : "Cancel subscription"}
                                </Button>
                            } />
                            <DialogContent className="border-negative/40">
                                <DialogHeader>
                                    <DialogTitle className="flex items-center gap-2">
                                        <TriangleAlert className="size-4 text-negative" aria-hidden="true" />Cancel {billinginfo.plan}?
                                    </DialogTitle>
                                    <DialogDescription>
                                        Your organization goes back to the Free plan: up to 3 members and 5 analyses.
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                    <DialogClose render={<Button variant="outline">Keep {billinginfo.plan}</Button>} />
                                    <DialogClose render={<Button variant="destructive" onClick={handleCancel}>Cancel subscription</Button>} />
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    )}
                </div>
            </div>

            <div className="divide-y divide-border border-t border-border bg-surface/40 p-6 sm:p-8 md:border-l md:border-t-0">
                <UsageRow label="Team seats" value={`${billinginfo.member_count} of ${billinginfo.max_users}`}>
                    <Seats used={billinginfo.member_count} total={billinginfo.max_users} />
                    <p className="mt-2 text-xs text-muted-foreground">
                        {free === 0 ? "All seats are taken. Upgrade to invite more people." : `${free} seat${free === 1 ? "" : "s"} left to invite.`}
                    </p>
                </UsageRow>
                <UsageRow label="Analyses included" value={String(plan.maxJobs)} />
                <UsageRow label="CSV and Excel export" value={plan.id === "Free" ? "—" : "Included"} />
                <UsageRow label="API key" value={plan.id === "Extra" ? "Included" : "—"} />
            </div>
        </section>
    );
}
