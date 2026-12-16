import { ReportDetails } from "@/app/types/report";
import { ArrowDownRight, Flame, Lightbulb, Minus } from "lucide-react";

const PRIORITY: Record<string, { chip: string; icon: typeof Flame; label: string }> = {
	high: { chip: "bg-primary/10 text-primary border-primary/25", icon: Flame, label: "High priority" },
	medium: { chip: "bg-warning/10 text-warning border-warning/25", icon: Minus, label: "Medium priority" },
	low: { chip: "bg-surface-raised text-muted-foreground border-border", icon: ArrowDownRight, label: "Low priority" },
};

export function FeaturesCard({ report }: { report: ReportDetails | null }) {
	const features = report?.blue_ocean?.features ?? [];
	const weakest = report?.blue_ocean?.weakest_suggestion;

	return (
		<div className="w-full min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-6">
			<h3 className="text-base font-semibold tracking-tight">What to build next</h3>
			<p className="mt-1 text-sm text-muted-foreground">Ideas from the comments, best first</p>

			{features.length === 0 ? (
				<p className="mt-6 rounded-xl border border-dashed border-border bg-surface-raised py-8 text-center text-sm text-muted-foreground">
					No feature ideas for this analysis.
				</p>
			) : (
				<ol className="mt-5 flex flex-col gap-3">
					{features.map((feature, index) => {
						const p = PRIORITY[feature.priority?.toLowerCase()] ?? PRIORITY.low;
						const top = index === 0;
						return (
							<li key={feature.name} className={`rounded-xl border p-4 ${top ? "border-primary/40 bg-primary/[0.04]" : "border-border"}`}>
								<div className="flex items-start gap-3">
									<span className={`flex size-8 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-semibold ${top ? "bg-primary text-primary-foreground" : "bg-surface-raised text-muted-foreground"}`}>
										{index + 1}
									</span>
									<div className="min-w-0 flex-1">
										<div className="flex flex-wrap items-center gap-2">
											<h4 className="text-sm font-semibold">{feature.name}</h4>
											<span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${p.chip}`}>
												<p.icon className="size-3" aria-hidden="true" />
												{p.label}
											</span>
										</div>
										<p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{feature.justification}</p>
									</div>
								</div>
							</li>
						);
					})}
				</ol>
			)}

			{weakest && (
				<div className="mt-4 flex gap-3 rounded-xl border border-dashed border-border p-4">
					<Lightbulb className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
					<div>
						<p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Least convincing idea</p>
						<p className="mt-1 text-sm leading-relaxed text-muted-foreground">{weakest}</p>
					</div>
				</div>
			)}
		</div>
	);
}
