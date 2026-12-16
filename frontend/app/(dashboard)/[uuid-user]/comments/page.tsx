"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowBigUp, ChevronDown, Download, ExternalLink, Search } from "lucide-react";
import { useJobsLive } from "@/hooks/useJobsLive";
import { useSelectedJobId } from "@/hooks/useSelectedJob";
import { getComments, type CommentRow, type CommentSort, type CommentTone } from "@/lib/api/comments";
import { PageHeader, PageShell } from "@/components/dashboard/overview/page-header";
import { Panel } from "@/components/dashboard/overview/panel";
import { sentimentLabel } from "@/components/dashboard/overview/report-text";
import { SentimentBar } from "@/components/comments/sentiment-bar";
import { downloadCommentsCsv } from "@/lib/comments-csv";
import { toast } from "@/lib/notify";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const PAGE_SIZE = 25;

const TONE_STYLE = {
	positive: "bg-positive/10 text-positive",
	neutral: "bg-neutral/15 text-muted-foreground",
	negative: "bg-negative/10 text-negative",
};

const TONES: { value: CommentTone; label: string }[] = [
	{ value: "all", label: "All" },
	{ value: "positive", label: "Positive" },
	{ value: "neutral", label: "Neutral" },
	{ value: "negative", label: "Negative" },
];

function redditUrl(link?: string | null) {
	return link && link.startsWith("https://www.reddit.com/r/") ? link : null;
}

function useDebounced(value: string, delay = 300) {
	const [debounced, setDebounced] = useState(value);
	useEffect(() => {
		const timer = setTimeout(() => setDebounced(value), delay);
		return () => clearTimeout(timer);
	}, [value, delay]);
	return debounced;
}

function CommentItem({ comment }: { comment: CommentRow }) {
	const score = comment.sentiment_score ?? 0;
	const tone = sentimentLabel(score);
	const link = redditUrl(comment.permalink);

	return (
		<li className="flex gap-3 py-4 first:pt-0 last:pb-0">
			<div className="flex w-10 shrink-0 flex-col items-center text-muted-foreground">
				<ArrowBigUp className="size-4" aria-hidden="true" />
				<span className="font-mono text-xs">{comment.upvotes}</span>
			</div>
			<div className="min-w-0 flex-1">
				<p className="whitespace-pre-line break-words text-sm leading-relaxed text-foreground">{comment.text}</p>
				<div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
					<span className="truncate">u/{comment.author ?? "deleted"}</span>
					<span className={`rounded-full px-1.5 py-0.5 font-mono ${TONE_STYLE[tone]}`}>
						{score >= 0 ? "+" : ""}
						{score.toFixed(2)}
					</span>
					{link && (
						<a
							href={link}
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
						>
							View on Reddit
							<ExternalLink className="size-3" aria-hidden="true" />
						</a>
					)}
				</div>
			</div>
		</li>
	);
}

export default function CommentsPage() {
	const router = useRouter();
	const userId = useParams<{ "uuid-user": string }>()["uuid-user"];
	const jobId = useSelectedJobId();
	const { jobs } = useJobsLive();
	const [tone, setTone] = useState<CommentTone>("all");
	const [sort, setSort] = useState<CommentSort>("top");
	const [search, setSearch] = useState("");
	const [page, setPage] = useState(0);
	const [exporting, setExporting] = useState(false);
	const q = useDebounced(search);

	useEffect(() => setPage(0), [jobId, tone, sort, q]);

	const { data, isLoading, isError, isFetching } = useQuery({
		queryKey: ["comments-page", jobId, tone, sort, q, page],
		queryFn: () => getComments(jobId as string, sort, q, PAGE_SIZE, { offset: page * PAGE_SIZE, tone }),
		enabled: !!jobId,
		retry: false,
		placeholderData: (previous) => previous,
	});

	const job = jobs.find((j) => j.id === jobId) ?? null;
	const doneJobs = jobs.filter((j) => j.status === "done");
	const matching = data?.matching ?? data?.comments.length ?? 0;
	const pages = Math.max(1, Math.ceil(matching / PAGE_SIZE));

	async function exportCsv() {
		if (!jobId) return;
		setExporting(true);
		try {
			const count = await downloadCommentsCsv(jobId, `${job?.name ?? "comments"}-comments`, { sort, q, tone });
			toast.success(`${count} comments exported`);
		} catch {
			toast.error("Export failed. Try again in a minute.");
		} finally {
			setExporting(false);
		}
	}

	return (
		<PageShell>
			<PageHeader
				title="Comments"
				description={
					job ? (
						<>
							Every comment behind <span className="font-medium text-foreground">{job.name}</span>, with its sentiment score
						</>
					) : (
						"Pick a finished analysis to read its comments."
					)
				}
				actions={
					<>
					<button
						type="button"
						onClick={exportCsv}
						disabled={!data || matching === 0 || exporting}
						className="inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm hover:bg-surface-raised disabled:opacity-40"
					>
						<Download className="size-4" aria-hidden="true" />
						{exporting ? "Exporting…" : "Export CSV"}
					</button>
					<DropdownMenu>
						<DropdownMenuTrigger
							render={
								<button
									type="button"
									className="inline-flex h-9 max-w-[220px] items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm hover:bg-surface-raised"
								/>
							}
						>
							<span className="truncate">{job?.name ?? "Select analysis"}</span>
							<ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end" className="max-h-80 w-64 overflow-y-auto">
							{doneJobs.length === 0 && <p className="px-2 py-1.5 text-sm text-muted-foreground">No finished analysis yet</p>}
							{doneJobs.map((j) => (
								<DropdownMenuItem key={j.id} onClick={() => router.push(`/${userId}/comments?job=${j.id}`)}>
									<span className="truncate">{j.name}</span>
								</DropdownMenuItem>
							))}
						</DropdownMenuContent>
					</DropdownMenu>
					</>
				}
			/>

			<Panel
				title={data ? `${matching} comment${matching === 1 ? "" : "s"}` : "Comments"}
				subtitle="Scores go from -1 (very negative) to +1 (very positive)"
				action={
					<label className="text-xs text-muted-foreground">
						<span className="sr-only">Sort comments</span>
						<select
							value={sort}
							onChange={(e) => setSort(e.target.value as CommentSort)}
							className="rounded-lg border border-border bg-card px-2 py-1 text-xs text-foreground outline-none focus:border-ring"
						>
							<option value="top">Most upvoted</option>
							<option value="negative">Most negative</option>
							<option value="positive">Most positive</option>
						</select>
					</label>
				}
			>
				{data && <SentimentBar positive={data.positive} neutral={data.neutral} negative={data.negative} />}

				<div className="mb-4 flex flex-wrap items-center gap-3">
					<div role="tablist" aria-label="Filter by sentiment" className="inline-flex rounded-xl border border-border bg-surface-raised p-0.5">
						{TONES.map((t) => (
							<button
								key={t.value}
								type="button"
								role="tab"
								aria-selected={tone === t.value}
								onClick={() => setTone(t.value)}
								className={`rounded-lg px-3 py-1 text-xs transition-colors ${tone === t.value ? "bg-card font-medium text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
							>
								{t.label}
							</button>
						))}
					</div>
					<label className="relative flex min-w-[200px] flex-1 items-center">
						<span className="sr-only">Search comments</span>
						<Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" aria-hidden="true" />
						<input
							type="search"
							value={search}
							maxLength={100}
							onChange={(e) => setSearch(e.target.value)}
							placeholder="Search in comments"
							className="h-8 w-full rounded-lg border border-border bg-card pl-8 pr-3 text-sm outline-none focus:border-ring"
						/>
					</label>
				</div>

				{!jobId ? (
					<p className="py-10 text-center text-sm text-muted-foreground">Run an analysis first, then its comments show up here.</p>
				) : isLoading ? (
					<ul className="flex flex-col gap-3" aria-busy="true">
						{[0, 1, 2, 3].map((i) => (
							<li key={i} className="h-16 animate-pulse rounded-xl bg-surface-raised" />
						))}
					</ul>
				) : isError || !data ? (
					<p className="py-10 text-center text-sm text-muted-foreground">Comments are not available for this analysis.</p>
				) : data.comments.length === 0 ? (
					<p className="py-10 text-center text-sm text-muted-foreground">No comment matches these filters.</p>
				) : (
					<ul className={`flex flex-col divide-y divide-border transition-opacity ${isFetching ? "opacity-60" : ""}`}>
						{data.comments.map((c) => (
							<CommentItem key={c.id} comment={c} />
						))}
					</ul>
				)}

				{data && pages > 1 && (
					<nav aria-label="Pages" className="mt-5 flex items-center justify-between text-xs text-muted-foreground">
						<button
							type="button"
							disabled={page === 0}
							onClick={() => setPage((p) => p - 1)}
							className="rounded-lg border border-border px-3 py-1.5 hover:bg-surface-raised disabled:opacity-40"
						>
							Previous
						</button>
						<span className="font-mono">
							{page + 1} / {pages}
						</span>
						<button
							type="button"
							disabled={page + 1 >= pages}
							onClick={() => setPage((p) => p + 1)}
							className="rounded-lg border border-border px-3 py-1.5 hover:bg-surface-raised disabled:opacity-40"
						>
							Next
						</button>
					</nav>
				)}
			</Panel>
		</PageShell>
	);
}
