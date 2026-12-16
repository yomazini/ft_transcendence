"use client";

import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
	AlertTriangle,
	ArrowDownCircle,
	ArrowUpCircle,
	Ban,
	Compass,
	Lightbulb,
	Megaphone,
	ShieldCheck,
	Sparkles,
	Target,
	TrendingUp,
	Waves,
	Wrench,
} from "lucide-react";

import SectionTitle from "./SectionTitle";
import { ReportDetails } from "@/app/types/report";

type Tone = {
	text: string;
	soft: string;
	dot: string;
	ring: string;
	tab: string;
};

const TONES = {
	positive: { text: "text-positive", soft: "bg-positive/10", dot: "bg-positive", ring: "border-positive/25", tab: "bg-positive text-background" },
	amber: { text: "text-warning", soft: "bg-warning/10", dot: "bg-warning", ring: "border-warning/25", tab: "bg-warning text-background" },
	blue: { text: "text-chart-2", soft: "bg-chart-2/10", dot: "bg-chart-2", ring: "border-chart-2/25", tab: "bg-chart-2 text-background" },
	negative: { text: "text-negative", soft: "bg-negative/10", dot: "bg-negative", ring: "border-negative/25", tab: "bg-negative text-background" },
	primary: { text: "text-primary", soft: "bg-primary/10", dot: "bg-primary", ring: "border-primary/25", tab: "bg-primary text-primary-foreground" },
	purple: { text: "text-chart-4", soft: "bg-chart-4/10", dot: "bg-chart-4", ring: "border-chart-4/25", tab: "bg-chart-4 text-background" },
	sky: { text: "text-sky-600 dark:text-sky-400", soft: "bg-sky-500/10", dot: "bg-sky-500", ring: "border-sky-500/25", tab: "" },
	indigo: { text: "text-indigo-600 dark:text-indigo-400", soft: "bg-indigo-500/10", dot: "bg-indigo-500", ring: "border-indigo-500/25", tab: "" },
	cyan: { text: "text-cyan-700 dark:text-cyan-400", soft: "bg-cyan-500/10", dot: "bg-cyan-500", ring: "border-cyan-500/25", tab: "" },
} satisfies Record<string, Tone>;

type Parsed = { text: string; tag?: string; score?: number; quote: boolean };

function asText(value: unknown): string {
	if (typeof value === "string") return value;
	if (value && typeof value === "object") {
		const item = value as { point?: string; action?: string; text?: string };
		return item.point ?? item.action ?? item.text ?? JSON.stringify(value);
	}
	return String(value ?? "");
}

function parse(value: unknown): Parsed {
	let text = asText(value).trim();
	let tag: string | undefined;
	let score: number | undefined;
	const tagMatch = text.match(/^\[([^\]]{1,30})\]\s*/);
	if (tagMatch) {
		tag = tagMatch[1];
		text = text.slice(tagMatch[0].length);
	}
	const scoreMatch = text.match(/\s*\((?:sentiment|score):\s*(-?\d+(?:\.\d+)?)\)\s*$/i);
	if (scoreMatch) {
		score = Number(scoreMatch[1]);
		text = text.slice(0, scoreMatch.index);
	}
	const quote = /^["“].*["”]$/.test(text);
	if (quote) text = text.slice(1, -1);
	return { text, tag, score, quote };
}

function asItems(value: unknown): Parsed[] {
	if (Array.isArray(value)) return value.map(parse).filter((p) => p.text);
	if (typeof value === "string" && value.trim()) return [parse(value)];
	return [];
}

const PREVIEW = 4;

function Quadrant({ title, hint, icon: Icon, tone, items }: { title: string; hint: string; icon: LucideIcon; tone: Tone; items: Parsed[] }) {
	const [open, setOpen] = useState(false);
	const shown = open ? items : items.slice(0, PREVIEW);
	return (
		<section className={`flex min-w-0 flex-col rounded-xl border ${tone.ring} bg-card p-4`}>
			<header className="flex items-start gap-3">
				<span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${tone.soft} ${tone.text}`}>
					<Icon className="size-4" aria-hidden="true" />
				</span>
				<div className="min-w-0 flex-1">
					<h3 className="flex items-center gap-2 text-sm font-semibold">
						{title}
						<span className={`rounded-full px-1.5 font-mono text-[11px] ${tone.soft} ${tone.text}`}>{items.length}</span>
					</h3>
					<p className="text-xs text-muted-foreground">{hint}</p>
				</div>
			</header>
			{items.length === 0 ? (
				<p className="mt-4 text-sm text-muted-foreground">Nothing found in the comments for this one.</p>
			) : (
				<ul className="mt-3 flex flex-col divide-y divide-border">
					{shown.map((item, i) => (
						<li key={i} className="flex min-w-0 gap-2.5 py-2.5 first:pt-1">
							<span className={`mt-2 size-1.5 shrink-0 rounded-full ${tone.dot}`} aria-hidden="true" />
							<div className="min-w-0 flex-1">
								<p className={`break-words text-sm leading-relaxed ${item.quote ? "italic text-foreground/90" : "text-foreground"}`}>
									{item.quote ? `“${item.text}”` : item.text}
								</p>
								{(item.tag || item.score !== undefined) && (
									<div className="mt-1 flex flex-wrap gap-1.5">
										{item.tag && <span className="rounded-md bg-surface-raised px-1.5 py-0.5 text-[11px] capitalize text-muted-foreground">{item.tag}</span>}
										{item.score !== undefined && (
											<span className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] ${item.score >= 0.05 ? "bg-positive/10 text-positive" : item.score <= -0.05 ? "bg-negative/10 text-negative" : "bg-surface-raised text-muted-foreground"}`}>
												{item.score > 0 ? "+" : ""}{item.score.toFixed(2)}
											</span>
										)}
									</div>
								)}
							</div>
						</li>
					))}
				</ul>
			)}
			{items.length > PREVIEW && (
				<button type="button" onClick={() => setOpen((o) => !o)} className={`mt-2 self-start text-xs font-medium ${tone.text} hover:underline`}>
					{open ? "Show less" : `Show all ${items.length}`}
				</button>
			)}
		</section>
	);
}

function Conclusion({ text, top }: { text: string; top?: { name: string; justification: string } }) {
	const sentences = text.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];
	const [headline, ...rest] = sentences;
	const paragraphs: string[] = [];
	for (let i = 0; i < rest.length; i += 2) paragraphs.push(rest.slice(i, i + 2).join(" "));
	const tone = TONES.purple;
	return (
		<div className="grid gap-4 py-5 lg:grid-cols-[1fr_18rem]">
			<section className={`rounded-xl border ${tone.ring} bg-card p-5`}>
				<div className={`flex items-center gap-2 text-xs font-medium uppercase tracking-wide ${tone.text}`}>
					<Compass className="size-4" aria-hidden="true" /> In one sentence
				</div>
				<p className="mt-2 text-lg font-medium leading-snug text-foreground">{headline}</p>
				{paragraphs.length > 0 && (
					<div className="mt-4 space-y-3 border-t border-border pt-4">
						{paragraphs.map((p, i) => <p key={i} className="text-sm leading-relaxed text-muted-foreground">{p}</p>)}
					</div>
				)}
			</section>
			<aside className="flex flex-col gap-4">
				{top && (
					<section className="rounded-xl border border-primary/25 bg-card p-4">
						<div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-primary">
							<Wrench className="size-4" aria-hidden="true" /> Build first
						</div>
						<p className="mt-2 text-sm font-medium text-foreground">{top.name}</p>
						<p className="mt-1 text-sm leading-relaxed text-muted-foreground">{top.justification}</p>
					</section>
				)}
				<section className="rounded-xl border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground">
					Written by the AI from the most upvoted comments of this analysis. Check the top comments above before you act on it.
				</section>
			</aside>
		</div>
	);
}

type TabId = "swot" | "ocean" | "conclusion";

export default function Strategic({ report, loading }: { report: ReportDetails | null; loading: boolean }) {
	const [tab, setTab] = useState<TabId>("swot");

	if (loading) {
		return (
			<div className="w-full min-w-0 self-start rounded-2xl border border-border bg-card p-5 sm:p-6">
				<SectionTitle icon={Megaphone}>Strategic Analysis</SectionTitle>
				<div className="mt-5 grid gap-4 sm:grid-cols-2" aria-busy="true">
					{[0, 1, 2, 3].map((i) => <div key={i} className="h-44 animate-pulse rounded-xl bg-surface-raised" />)}
				</div>
			</div>
		);
	}

	const blue = report?.blue_ocean as { strategy?: Record<string, unknown>; [key: string]: unknown } | undefined;
	const strategy = (blue?.strategy ?? blue) as Record<string, unknown> | undefined;
	const conclusion = typeof report?.conclusion === "string" ? report.conclusion.trim() : "";
	const top = report?.blue_ocean?.features?.[0];

	const tabs: { id: TabId; label: string; icon: LucideIcon; tone: Tone }[] = [
		{ id: "swot", label: "SWOT", icon: Target, tone: TONES.primary },
		{ id: "ocean", label: "Blue Ocean", icon: Waves, tone: TONES.blue },
		...(conclusion ? [{ id: "conclusion" as const, label: "Conclusion", icon: Lightbulb, tone: TONES.purple }] : []),
	];
	const current = tab === "conclusion" && !conclusion ? "swot" : tab;

	const swot = [
		{ title: "Strengths", hint: "What people like", icon: ShieldCheck, tone: TONES.positive, items: asItems(report?.swot?.strengths) },
		{ title: "Weaknesses", hint: "What people complain about", icon: AlertTriangle, tone: TONES.amber, items: asItems(report?.swot?.weaknesses) },
		{ title: "Opportunities", hint: "What people wish existed", icon: TrendingUp, tone: TONES.blue, items: asItems(report?.swot?.opportunities) },
		{ title: "Threats", hint: "What could push people away", icon: Ban, tone: TONES.negative, items: asItems(report?.swot?.threats) },
	];
	const ocean = [
		{ title: "Eliminate", hint: "Stop doing it, nobody values it", icon: Ban, tone: TONES.indigo, items: asItems(strategy?.eliminate) },
		{ title: "Reduce", hint: "Do less of it than competitors", icon: ArrowDownCircle, tone: TONES.sky, items: asItems(strategy?.reduce) },
		{ title: "Raise", hint: "Do it better than competitors", icon: ArrowUpCircle, tone: TONES.blue, items: asItems(strategy?.raise) },
		{ title: "Create", hint: "Offer something nobody offers", icon: Sparkles, tone: TONES.cyan, items: asItems(strategy?.create) },
	];

	return (
		<div className="flex w-full min-w-0 flex-col self-start rounded-2xl border border-border bg-card p-5 sm:p-6">
			<SectionTitle icon={Megaphone}>
				<span>Strategic Analysis</span>
			</SectionTitle>

			<div role="tablist" aria-label="Report sections" className="mt-5 flex gap-1 rounded-xl border border-border bg-surface-raised p-1">
				{tabs.map((t) => {
					const active = current === t.id;
					return (
						<button
							key={t.id}
							type="button"
							role="tab"
							aria-selected={active}
							onClick={() => setTab(t.id)}
							className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${active ? t.tone.tab : "text-muted-foreground hover:bg-card hover:text-foreground"}`}
						>
							<t.icon className="size-4 shrink-0" aria-hidden="true" />
							<span className="truncate">{t.label}</span>
						</button>
					);
				})}
			</div>

			{current === "conclusion" ? (
				<Conclusion text={conclusion} top={top} />
			) : (
				<div role="tabpanel" className="grid grid-cols-1 gap-4 py-5 md:grid-cols-2">
					{(current === "swot" ? swot : ocean).map((q) => <Quadrant key={q.title} {...q} />)}
				</div>
			)}
		</div>
	);
}
