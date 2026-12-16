import type { LucideIcon } from "lucide-react";
import { Sparkline } from "./sparkline";

export function KpiCard({ label, value, delta, deltaSuffix = "", icon: Icon, trend, hint }: {
	label: string;
	value: string;
	delta?: number | null;
	deltaSuffix?: string;
	icon: LucideIcon;
	trend?: number[];
	hint?: string;
}) {
	const up = (delta ?? 0) >= 0;
	return (
		<div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-4">
			<div className="flex items-center justify-between">
				<span className="flex size-8 items-center justify-center rounded-lg bg-surface-raised text-muted-foreground">
					<Icon className="size-4" aria-hidden="true" />
				</span>
				{delta !== undefined && delta !== null && (
					<span className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-medium ${up ? "bg-positive/10 text-positive" : "bg-negative/10 text-negative"}`}>
						{up ? "+" : ""}{delta.toFixed(2)}{deltaSuffix}
					</span>
				)}
			</div>
			<div className="flex items-end justify-between gap-2">
				<div className="min-w-0">
					<p className="text-xs text-muted-foreground">{label}</p>
					<p className="mt-1 truncate font-mono text-2xl font-medium tracking-tight text-foreground">{value}</p>
					{hint && <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{hint}</p>}
				</div>
				{trend && <Sparkline values={trend} className={up ? "text-positive" : "text-negative"} />}
			</div>
		</div>
	);
}
