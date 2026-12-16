"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo } from "react";
import { toast } from "@/lib/notify";
import { reportToMarkdown } from "@/lib/report-markdown";
import { Activity, ChevronDown, Download, MessageSquareText, MessagesSquare, Plus, Smile, Users } from "lucide-react";

import { FactorsCard } from "@/components/dashboard/home/Factors";
import { FeaturesCard } from "@/components/dashboard/home/Features";
import Strategic from "@/components/dashboard/home/Strategic";
import { Gauge } from "@/components/dashboard/overview/gauge";
import { InsightsPanel } from "@/components/dashboard/overview/insights-panel";
import { KpiCard } from "@/components/dashboard/overview/kpi-card";
import { Panel } from "@/components/dashboard/overview/panel";
import { QuickActions } from "@/components/dashboard/overview/quick-actions";
import { RecentAnalyses } from "@/components/dashboard/overview/recent-analyses";
import { SentimentChart } from "@/components/dashboard/overview/sentiment-chart";
import { TeamCard } from "@/components/dashboard/overview/team-card";
import { TopComments } from "@/components/dashboard/overview/top-comments";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useExportReport } from "@/hooks/use-exportReport";
import { useJobsLive } from "@/hooks/useJobsLive";
import { useReportById } from "@/hooks/useReportById";
import { useReportComments } from "@/hooks/useReportComments";
import { useSelectedJobId } from "@/hooks/useSelectedJob";

function openChat() {
	window.dispatchEvent(new Event("redditlens:open-chat"));
}

export default function DashboardPage() {
	const router = useRouter();
	const userId = useParams<{ "uuid-user": string }>()["uuid-user"];
	const { name } = useCurrentUser();
	const { jobs, loading: jobsLoading } = useJobsLive();
	const id = useSelectedJobId();
	const { report, loading } = useReportById(id);
	const { summary } = useReportComments(id, "top", "", 1);
	const { exportRep, expLoading } = useExportReport();

	const job = jobs.find((j) => j.id === id) ?? null;
	const doneJobs = jobs.filter((j) => j.status === "done");
	const running = jobs.filter((j) => j.status === "running" || j.status === "scraping" || j.status === "queued").length;

	const trend = useMemo(
		() => [...(report?.result ?? [])]
			.sort((a, b) => Date.parse(String(a.day)) - Date.parse(String(b.day)))
			.map((p) => p.sentiment_score),
		[report],
	);
	const average = summary?.average ?? trend.at(-1) ?? 0;
	const delta = trend.length > 1 ? trend[trend.length - 1] - trend[trend.length - 2] : null;
	const total = summary?.total ?? 0;
	const positiveShare = total ? (summary!.positive / total) * 100 : 0;
	const score = ((average + 1) / 2) * 100;

	async function copyMarkdown() {
		if (!report) {
			toast.error("Pick a finished analysis first.");
			return;
		}
		try {
			await navigator.clipboard.writeText(reportToMarkdown(report, job));
			toast.success("Report copied as Markdown. Paste it in Notion, Slack or a doc.");
		} catch {
			toast.error("Your browser blocked the clipboard.");
		}
	}

	async function handleExport(format: "CSV" | "XLSX") {
		try {
			await exportRep(id, format);
			toast.success(`${format} export downloaded`);
		} catch {
			toast.error("Export failed. Pick a finished analysis first.");
		}
	}

	if (!jobsLoading && jobs.length === 0) {
		return (
			<main className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
				<span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
					<Activity className="size-6" aria-hidden="true" />
				</span>
				<h1 className="text-2xl font-semibold tracking-tight">Run your first analysis</h1>
				<p className="text-muted-foreground">
					Point RedditLens at a subreddit or a thread. It reads every comment, scores the mood and writes a SWOT and Blue Ocean report.
				</p>
				<Link href={`/${userId}/new_job`} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
					<Plus className="size-4" aria-hidden="true" /> New analysis
				</Link>
			</main>
		);
	}

	return (
		<main className="mx-auto flex w-full max-w-[1400px] flex-col gap-5 px-1 py-2 sm:px-3">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div className="min-w-0">
					<h1 className="text-2xl font-semibold tracking-tight">Welcome back{name ? `, ${name}` : ""}</h1>
					<p className="mt-1 text-sm text-muted-foreground">
						{job ? <>Showing <span className="font-medium text-foreground">{job.name}</span> · <span className="font-mono text-xs">{job.target}</span></> : "Pick an analysis to see its report."}
					</p>
				</div>
				<div className="flex flex-wrap items-center gap-2">
					<DropdownMenu>
						<DropdownMenuTrigger render={<button type="button" className="inline-flex h-9 max-w-[220px] items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm hover:bg-surface-raised" />}>
							<span className="truncate">{job?.name ?? "Select analysis"}</span>
							<ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end" className="max-h-80 w-64 overflow-y-auto">
							{doneJobs.map((j) => (
								<DropdownMenuItem key={j.id} onClick={() => router.push(`/${userId}/dashboard?job=${j.id}`)}>
									<span className="truncate">{j.name}</span>
								</DropdownMenuItem>
							))}
						</DropdownMenuContent>
					</DropdownMenu>
					<DropdownMenu>
						<DropdownMenuTrigger render={<button type="button" disabled={!id || expLoading} className="inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm hover:bg-surface-raised disabled:opacity-50" />}>
							<Download className="size-4" aria-hidden="true" /> {expLoading ? "Exporting…" : "Export"}
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuItem onClick={() => handleExport("CSV")}>CSV</DropdownMenuItem>
							<DropdownMenuItem onClick={() => handleExport("XLSX")}>Excel (XLSX)</DropdownMenuItem>
							<DropdownMenuItem onClick={copyMarkdown}>Copy as Markdown</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
					<button type="button" onClick={openChat} disabled={!id} className="inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm hover:bg-surface-raised disabled:opacity-50">
						<MessageSquareText className="size-4" aria-hidden="true" /> Ask AI
					</button>
					<Link href={`/${userId}/new_job`} className="inline-flex h-9 items-center gap-2 rounded-xl bg-primary px-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
						<Plus className="size-4" aria-hidden="true" /> New analysis
					</Link>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<KpiCard label="Comments analyzed" value={total.toLocaleString()} icon={MessagesSquare} hint={job ? `from ${job.target}` : undefined} />
				<KpiCard label="Average sentiment" value={`${average >= 0 ? "+" : ""}${average.toFixed(2)}`} delta={delta} icon={Smile} trend={trend} hint="−1 negative · +1 positive" />
				<KpiCard label="Positive comments" value={`${positiveShare.toFixed(0)}%`} icon={Activity} hint={summary ? `${summary.positive} positive · ${summary.negative} negative` : undefined} />
				<KpiCard label="Analyses" value={String(jobs.length)} icon={Users} hint={running ? `${running} running now` : `${doneJobs.length} finished`} />
			</div>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
				<SentimentChart points={report?.result ?? []} />
				<InsightsPanel report={loading ? null : report} onAsk={openChat} />
			</div>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
				<RecentAnalyses jobs={jobs} userId={userId} selectedId={id} />
				<div className="flex flex-col gap-4">
					<Panel title="Market satisfaction" subtitle="Average sentiment on a 0–100 scale">
						<div className="flex items-center gap-4">
							<Gauge score={score} />
							<div className="min-w-0 flex-1 space-y-2">
								{summary && total > 0 ? (
									<>
										<div className="flex h-2 overflow-hidden rounded-full" aria-hidden="true">
											<div className="bg-negative" style={{ width: `${(summary.negative / total) * 100}%` }} />
											<div className="bg-neutral" style={{ width: `${(summary.neutral / total) * 100}%` }} />
											<div className="bg-positive" style={{ width: `${(summary.positive / total) * 100}%` }} />
										</div>
										<dl className="grid grid-cols-3 gap-1 text-[11px] text-muted-foreground">
											<div><dt>Negative</dt><dd className="font-mono text-foreground">{summary.negative}</dd></div>
											<div><dt>Neutral</dt><dd className="font-mono text-foreground">{summary.neutral}</dd></div>
											<div><dt>Positive</dt><dd className="font-mono text-foreground">{summary.positive}</dd></div>
										</dl>
									</>
								) : (
									<p className="text-xs text-muted-foreground">No comments counted yet.</p>
								)}
							</div>
						</div>
					</Panel>
					<QuickActions userId={userId} onExport={handleExport} onAsk={openChat} canExport={!!id} />
				</div>
			</div>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
				<TopComments jobId={id} />
				<TeamCard userId={userId} />
			</div>

			<h2 className="mt-4 text-lg font-semibold tracking-tight">Strategy report</h2>
			<Strategic report={report} loading={loading} />
			<div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
				<FactorsCard report={report} />
				<FeaturesCard report={report} />
			</div>
		</main>
	);
}
