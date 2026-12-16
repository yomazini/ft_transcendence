"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { SentimentPoint } from "@/app/types/report";
import { Panel } from "./panel";

const RANGES = [
	{ id: "7", label: "7d", days: 7 },
	{ id: "30", label: "30d", days: 30 },
	{ id: "all", label: "All", days: Infinity },
] as const;

type Range = (typeof RANGES)[number]["id"];

function toTime(day: SentimentPoint["day"]): number {
	if (typeof day === "number") return day;
	const t = Date.parse(day);
	return Number.isNaN(t) ? 0 : t;
}

export function SentimentChart({ points }: { points: SentimentPoint[] }) {
	const [range, setRange] = useState<Range>("30");

	const data = useMemo(() => {
		const sorted = [...points]
			.map((p) => ({ t: toTime(p.day), score: Number(p.sentiment_score.toFixed(3)) }))
			.sort((a, b) => a.t - b.t);
		const last = sorted.at(-1)?.t ?? 0;
		const days = RANGES.find((r) => r.id === range)?.days ?? Infinity;
		return sorted.filter((p) => last - p.t <= days * 86_400_000).map((p, i) => ({ ...p, run: i + 1 }));
	}, [points, range]);

	const latest = data.at(-1)?.score ?? 0;
	const first = data[0]?.score ?? 0;
	const change = latest - first;

	return (
		<Panel
			title="Sentiment over time"
			subtitle="Average VADER score of the comments, from −1 (negative) to +1 (positive)"
			className="lg:col-span-2"
			action={
				<div className="flex rounded-lg border border-border p-0.5" role="group" aria-label="Time range">
					{RANGES.map((r) => (
						<button
							key={r.id}
							type="button"
							onClick={() => setRange(r.id)}
							aria-pressed={range === r.id}
							className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${range === r.id ? "bg-surface-raised text-foreground" : "text-muted-foreground hover:text-foreground"}`}
						>
							{r.label}
						</button>
					))}
				</div>
			}
		>
			<div className="mb-3 flex items-baseline gap-3">
				<span className="font-mono text-3xl font-medium tracking-tight">{latest >= 0 ? "+" : ""}{latest.toFixed(2)}</span>
				{data.length > 1 && (
					<span className={`font-mono text-xs ${change >= 0 ? "text-positive" : "text-negative"}`}>
						{change >= 0 ? "▲" : "▼"} {Math.abs(change).toFixed(2)} over the period
					</span>
				)}
			</div>
			{data.length === 0 ? (
				<p className="flex h-56 items-center justify-center text-sm text-muted-foreground">No sentiment data for this analysis yet.</p>
			) : (
				<div className="h-56 w-full">
					<ResponsiveContainer width="100%" height="100%">
						<AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
							<defs>
								<linearGradient id="sentiment-fill" x1="0" y1="0" x2="0" y2="1">
									<stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.28} />
									<stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
								</linearGradient>
							</defs>
							<CartesianGrid vertical={false} stroke="var(--border)" />
							<XAxis
								dataKey="run"
								type="number"
								domain={["dataMin", "dataMax"]}
								allowDecimals={false}
								tickFormatter={(r: number) => `#${r}`}
								tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
								axisLine={false}
								tickLine={false}
								minTickGap={32}
							/>
							<YAxis domain={[-1, 1]} ticks={[-1, -0.5, 0, 0.5, 1]} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
							<ReferenceLine y={0} stroke="var(--neutral)" strokeDasharray="4 4" />
							<Tooltip
								contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 12 }}
								labelStyle={{ color: "var(--muted-foreground)" }}
								itemStyle={{ color: "var(--foreground)" }}
								labelFormatter={(r) => {
									const point = data[Number(r) - 1];
									return point ? `Run #${r} · ${new Date(point.t).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}` : `Run #${r}`;
								}}
								formatter={(v) => [Number(v).toFixed(3), "Sentiment"]}
							/>
							<Area type="monotone" dataKey="score" stroke="var(--chart-2)" strokeWidth={2} fill="url(#sentiment-fill)" dot={{ r: 3, fill: "var(--chart-2)", strokeWidth: 0 }} activeDot={{ r: 5 }} />
						</AreaChart>
					</ResponsiveContainer>
				</div>
			)}
		</Panel>
	);
}
