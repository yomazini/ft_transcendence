import { type PaidPlan } from "@/lib/api/billing";
import { PLANS } from "@/lib/billing/plans";
import { ArrowRight, Loader2 } from "lucide-react";

type Plan = (typeof PLANS)[number];

export function PlanCard({ plan, current, direction, processingPlan, onCheckout }: {
  plan: Plan;
  current: boolean;
  direction: "up" | "down" | "same";
  processingPlan: PaidPlan | null;
  onCheckout: (plan: PaidPlan) => void;
}) {
  const isFree = plan.id === "Free";
  const busy = processingPlan === plan.id;

  return (
    <li className={`flex flex-col gap-4 rounded-2xl border p-5 transition-colors sm:flex-row sm:items-center sm:gap-6 ${current ? "border-primary/60 bg-primary/5" : "border-border bg-card hover:border-foreground/20"}`}>
      <span aria-hidden="true" className={`hidden size-5 shrink-0 items-center justify-center rounded-full border-2 sm:flex ${current ? "border-primary" : "border-border"}`}>
        {current && <span className="size-2 rounded-full bg-primary" />}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">{plan.name}</h3>
          {current && <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-medium text-primary-foreground">Your plan</span>}
          {plan.id === "Premium" && !current && <span className="rounded-full bg-surface-raised px-2 py-0.5 text-[11px] text-muted-foreground">Most popular</span>}
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground">{plan.description}</p>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
          <span>{plan.maxUsers} members</span>
          <span>{plan.maxJobs} analyses</span>
        </p>
      </div>

      <p className="shrink-0 sm:w-28 sm:text-right">
        <span className="font-mono text-2xl font-medium">${plan.price}</span>
        <span className="text-xs text-muted-foreground"> / mo</span>
      </p>

      <div className="shrink-0 sm:w-40">
        {current ? (
          <p className="text-center text-sm text-muted-foreground sm:text-right">Current plan</p>
        ) : isFree ? (
          <p className="text-center text-xs text-muted-foreground sm:text-right">Cancel your subscription to switch</p>
        ) : (
          <button
            type="button"
            disabled={processingPlan !== null}
            onClick={() => onCheckout(plan.id as PaidPlan)}
            className={`group inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${direction === "up" ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border border-border hover:bg-surface-raised"}`}
          >
            {busy ? (
              <><Loader2 className="size-4 animate-spin" aria-hidden="true" />Processing…</>
            ) : (
              <>{direction === "up" ? "Upgrade" : "Switch"} to {plan.name}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></>
            )}
          </button>
        )}
      </div>
    </li>
  );
}
