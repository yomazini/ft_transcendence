import { type Billing } from "@/lib/api/billing";
import { Users } from "lucide-react";


export default function TeamUsageCard({ billinginfo }: { billinginfo: Billing | null }) {

    if (!billinginfo) return null

    const usagePercentage = Math.min(
        100,
        Math.round(
            (billinginfo.member_count / billinginfo.max_users) * 100,
        ),
    );

    return (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-2">
                <Users className="size-5 text-primary" />
                <h2 className="font-semibold text-foreground"> Team usage</h2>
            </div>
            <p className="mt-7 text-3xl font-semibold text-foreground">
                {billinginfo.member_count}
                <span className="text-base font-normal text-foreground"> / {billinginfo.max_users} members</span>
            </p>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-surface-raised">
                <div className="h-full rounded-full bg-primary font-medium text-primary-foreground hover:bg-primary/90 transition-all" style={{ width: `${usagePercentage}%` }} />
            </div>
            <p className="mt-3 text-sm text-foreground">
                {Math.max(0, billinginfo.max_users - billinginfo.member_count)} seats available on your current plan.
            </p>
        </div>
    )
}



