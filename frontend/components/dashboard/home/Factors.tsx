import { ReportDetails } from "@/app/types/report";

function toneOf(p: number) {
	if (p >= 60) return { stroke: "var(--positive)", text: "text-positive", label: "Happy" };
	if (p >= 35) return { stroke: "var(--warning)", text: "text-warning", label: "Mixed" };
	return { stroke: "var(--negative)", text: "text-negative", label: "Unhappy" };
}

function Ring({ percent, empty }: { percent: number; empty: boolean }) {
	const r = 30;
	const c = 2 * Math.PI * r;
	const tone = toneOf(percent);
	return (
		<svg viewBox="0 0 76 76" className="size-20 -rotate-90" aria-hidden="true">
			<circle cx="38" cy="38" r={r} fill="none" stroke="var(--surface-raised)" strokeWidth="7" strokeDasharray={empty ? "3 5" : undefined} />
			{!empty && (
				<circle cx="38" cy="38" r={r} fill="none" stroke={tone.stroke} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${(percent / 100) * c} ${c}`} />
			)}
		</svg>
	);
}

export function FactorsCard({ report }: { report: ReportDetails | null }) {
	const factors = Object.entries(report?.blue_ocean?.factors ?? {})
		.map(([name, f]) => ({
			name: name.replaceAll("_", " "),
			mentions: f.importance,
			percent: Math.min(100, Math.max(0, Math.round(f.satisfaction * 100))),
		}))
		.sort((a, b) => b.mentions - a.mentions);
	const maxMentions = Math.max(1, ...factors.map((f) => f.mentions));

	return (
		<div className="min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-6">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div>
					<h3 className="text-base font-semibold tracking-tight">Satisfaction by factor</h3>
					<p className="mt-1 text-sm text-muted-foreground">How happy people are with each topic, most talked-about first</p>
				</div>
				<div className="flex gap-3 text-[11px] text-muted-foreground">
					<span className="flex items-center gap-1"><span className="size-2 rounded-full bg-positive" />60%+</span>
					<span className="flex items-center gap-1"><span className="size-2 rounded-full bg-warning" />35–59%</span>
					<span className="flex items-center gap-1"><span className="size-2 rounded-full bg-negative" />under 35%</span>
				</div>
			</div>

			{factors.length === 0 ? (
				<p className="mt-6 rounded-xl border border-dashed border-border bg-surface-raised py-8 text-center text-sm text-muted-foreground">
					No satisfaction data for this analysis.
				</p>
			) : (
				<ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
					{factors.map((f) => {
						const empty = f.mentions === 0;
						const tone = toneOf(f.percent);
						return (
							<li key={f.name} className="flex flex-col items-center rounded-xl border border-border p-3 text-center">
								<div className="relative">
									<Ring percent={f.percent} empty={empty} />
									<span className={`absolute inset-0 flex items-center justify-center font-mono text-base font-medium ${empty ? "text-muted-foreground" : tone.text}`}>
										{empty ? "—" : `${f.percent}%`}
									</span>
								</div>
								<p className="mt-2 text-sm font-medium capitalize">{f.name}</p>
								<p className="text-[11px] text-muted-foreground">
									{empty ? "Not mentioned" : `${tone.label} · ${f.mentions} mention${f.mentions === 1 ? "" : "s"}`}
								</p>
								<div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-raised" title={`${f.mentions} mentions`}>
									<div className="h-full rounded-full bg-muted-foreground/50" style={{ width: `${(f.mentions / maxMentions) * 100}%` }} />
								</div>
							</li>
						);
					})}
				</ul>
			)}
		</div>
	);
}
