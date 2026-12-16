"use client";

import { useState } from "react";
import { Check, Minus } from "lucide-react";
import { createCheckout, updateSubscription, type Billing, type PaidPlan } from "@/lib/api/billing";
import { PLANS } from "@/lib/billing/plans";
import { toast } from "@/lib/notify";
import { PlanCard } from "./PlanCard";

const COMPARE: { label: string; values: (string | boolean)[] }[] = [
    { label: "Team members", values: ["3", "5", "20"] },
    { label: "Analyses", values: ["5", "10", "20"] },
    { label: "SWOT and Blue Ocean reports", values: [true, true, true] },
    { label: "Ask the AI about a report", values: [true, true, true] },
    { label: "Roles: Admin, Analyst, Viewer", values: [false, true, true] },
    { label: "CSV and Excel export", values: [false, true, true] },
    { label: "API key", values: [false, false, true] },
];

export default function AvailablePlans({ billinginfo, onPlanChanged }: { billinginfo: Billing | null; onPlanChanged: () => Promise<void> }) {
    const [processingPlan, setProcessingPlan] = useState<PaidPlan | null>(null);

    if (!billinginfo) return null;

    const currentIndex = Math.max(0, PLANS.findIndex((p) => p.id === billinginfo.plan));

    async function handleCheckout(plan: PaidPlan) {
        if (processingPlan !== null) return;
        setProcessingPlan(plan);
        try {
            if (billinginfo?.status === "Active") {
                const result = await updateSubscription(plan);
                await onPlanChanged();
                toast.success(result.message);
            } else {
                const checkout = await createCheckout(plan);
                if (!checkout.url) throw new Error("Checkout URL is missing.");
                window.location.assign(checkout.url);
            }
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Unable to change subscription.");
        } finally {
            setProcessingPlan(null);
        }
    }

    return (
        <section id="plans" className="scroll-mt-24">
            <h2 className="text-lg font-semibold">Plans</h2>
            <p className="mt-1 text-sm text-muted-foreground">Prices are per organization, not per member. Change or cancel at any time.</p>

            <ul className="mt-5 grid gap-3">
                {PLANS.map((plan, i) => (
                    <PlanCard
                        key={plan.id}
                        plan={plan}
                        current={i === currentIndex}
                        direction={i > currentIndex ? "up" : i < currentIndex ? "down" : "same"}
                        processingPlan={processingPlan}
                        onCheckout={handleCheckout}
                    />
                ))}
            </ul>

            <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card">
                <table className="w-full min-w-[520px] text-sm">
                    <caption className="sr-only">Compare plans</caption>
                    <thead>
                        <tr className="border-b border-border">
                            <th scope="col" className="px-5 py-3 text-left font-medium text-muted-foreground">Compare</th>
                            {PLANS.map((p, i) => (
                                <th key={p.id} scope="col" className={`w-28 px-4 py-3 text-center font-semibold ${i === currentIndex ? "bg-primary/5 text-primary" : ""}`}>{p.name}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {COMPARE.map((row) => (
                            <tr key={row.label} className="border-b border-border last:border-0">
                                <th scope="row" className="px-5 py-3 text-left font-normal">{row.label}</th>
                                {row.values.map((v, i) => (
                                    <td key={i} className={`px-4 py-3 text-center ${i === currentIndex ? "bg-primary/5" : ""}`}>
                                        {typeof v === "string" ? (
                                            <span className="font-mono">{v}</span>
                                        ) : v ? (
                                            <Check className="mx-auto size-4 text-positive" aria-label="Included" />
                                        ) : (
                                            <Minus className="mx-auto size-4 text-muted-foreground/60" aria-label="Not included" />
                                        )}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
