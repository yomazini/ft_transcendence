"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowBigUp } from "lucide-react";
import { useReportComments } from "@/hooks/useReportComments";
import type { CommentSort } from "@/lib/api/comments";
import { Panel } from "./panel";
import { sentimentLabel } from "./report-text";

const TONE = {
	positive: "bg-positive/10 text-positive",
	neutral: "bg-neutral/15 text-muted-foreground",
	negative: "bg-negative/10 text-negative",
};

export function TopComments({ jobId }: { jobId: string | null }) {
	const [sort, setSort] = useState<CommentSort>("top");
	const { summary, loading, error } = useReportComments(jobId, sort, "", 5);
	const userId = useParams<{ "uuid-user": string }>()["uuid-user"];

	return (
		<Panel
			title="What people say"
			subtitle="Real comments behind the numbers"
			className="lg:col-span-2"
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
			{loading ? (
				<ul className="flex flex-col gap-3" aria-busy="true">
					{[0, 1, 2].map((i) => <li key={i} className="h-14 animate-pulse rounded-xl bg-surface-raised" />)}
				</ul>
			) : error || !summary ? (
				<p className="text-sm text-muted-foreground">Comments are not available for this analysis.</p>
			) : (
				<ul className="flex flex-col divide-y divide-border">
					{summary.comments.map((c) => {
						const tone = sentimentLabel(c.sentiment_score ?? 0);
						return (
							<li key={c.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
								<div className="flex w-10 shrink-0 flex-col items-center text-muted-foreground">
									<ArrowBigUp className="size-4" aria-hidden="true" />
									<span className="font-mono text-xs">{c.upvotes}</span>
								</div>
								<div className="min-w-0 flex-1">
									<p className="line-clamp-2 text-sm leading-relaxed text-foreground">{c.text}</p>
									<div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
										<span className="truncate">u/{c.author ?? "deleted"}</span>
										<span className={`rounded-full px-1.5 py-0.5 font-mono ${TONE[tone]}`}>{(c.sentiment_score ?? 0).toFixed(2)}</span>
									</div>
								</div>
							</li>
						);
					})}
				</ul>
			)}
			{jobId && summary && summary.total > 0 && (
				<Link
					href={`/${userId}/comments?job=${jobId}`}
					className="mt-4 self-start text-xs font-medium text-primary hover:underline"
				>
					See all {summary.total} comments
				</Link>
			)}
		</Panel>
	);
}
