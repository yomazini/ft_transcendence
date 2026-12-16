import { Sparkles } from "lucide-react";
import type { ReportDetails } from "@/app/types/report";
import { Panel } from "./panel";
import { itemText } from "./report-text";

export function InsightsPanel({ report, onAsk }: { report: ReportDetails | null; onAsk: () => void }) {
	const items: { tone: string; label: string; text: string }[] = [];
	const conclusion = report?.conclusion?.split(/(?<=[.!?])\s+/).filter(Boolean)[0];
	if (conclusion) items.push({ tone: "bg-chart-2", label: "Summary", text: conclusion });
	const strength = itemText(report?.swot?.strengths?.[0]);
	if (strength) items.push({ tone: "bg-positive", label: "Strength", text: strength });
	const weakness = itemText(report?.swot?.weaknesses?.[0]);
	if (weakness) items.push({ tone: "bg-negative", label: "Weakness", text: weakness });
	const opportunity = itemText(report?.swot?.opportunities?.[0]);
	if (opportunity) items.push({ tone: "bg-primary", label: "Opportunity", text: opportunity });
	const topIdea = report?.blue_ocean?.features?.[0];
	if (topIdea) items.push({ tone: "bg-chart-4", label: "Build first", text: `${topIdea.name}: ${topIdea.justification}` });

	return (
		<Panel
			title="AI insights"
			subtitle="From the latest report"
			action={<span className="flex size-7 items-center justify-center rounded-lg bg-accent text-accent-foreground"><Sparkles className="size-3.5" aria-hidden="true" /></span>}
		>
			{items.length === 0 ? (
				<p className="text-sm text-muted-foreground">Insights appear when an analysis finishes.</p>
			) : (
				<ul className="flex flex-col gap-4">
					{items.slice(0, 4).map((item) => (
						<li key={item.label} className="flex gap-3">
							<span className={`mt-1.5 size-2 shrink-0 rounded-full ${item.tone}`} aria-hidden="true" />
							<div className="min-w-0">
								<p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{item.label}</p>
								<p className="mt-0.5 line-clamp-3 text-sm leading-relaxed text-foreground">{item.text}</p>
							</div>
						</li>
					))}
				</ul>
			)}
			<button type="button" onClick={onAsk} className="mt-auto self-start pt-4 text-sm font-medium text-primary hover:underline">
				Ask about this report →
			</button>
		</Panel>
	);
}
