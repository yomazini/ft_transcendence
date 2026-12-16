import Link from "next/link";
import type { JobItem } from "@/lib/api/jobs";
import { Panel } from "./panel";
import { StatusPill } from "./status-pill";

export function RecentAnalyses({ jobs, userId, selectedId }: { jobs: JobItem[]; userId: string; selectedId: string | null }) {
	return (
		<Panel
			title="Recent jobs"
			subtitle={`${jobs.length} in your organization`}
			className="lg:col-span-2"
			action={<Link href={`/${userId}/new_job`} className="text-xs font-medium text-primary hover:underline">View all</Link>}
		>
			{jobs.length === 0 ? (
				<p className="text-sm text-muted-foreground">No analyses yet.</p>
			) : (
				<div className="-mx-5 overflow-x-auto">
					<table className="w-full min-w-[520px] text-sm">
						<thead>
							<tr className="text-left text-[11px] uppercase tracking-wide text-muted-foreground">
								<th className="px-5 pb-2 font-medium">Analysis</th>
								<th className="px-3 pb-2 font-medium">Target</th>
								<th className="px-3 pb-2 font-medium">Started</th>
								<th className="px-5 pb-2 text-right font-medium">Status</th>
							</tr>
						</thead>
						<tbody>
							{jobs.slice(0, 6).map((job) => (
								<tr key={job.id} className={`border-t border-border ${job.id === selectedId ? "bg-surface-raised/60" : ""}`}>
									<td className="max-w-[220px] px-5 py-2.5">
										<Link href={`/${userId}/dashboard?job=${job.id}`} className="block truncate font-medium text-foreground hover:text-primary">
											{job.name}
										</Link>
									</td>
									<td className="max-w-[200px] truncate px-3 py-2.5 font-mono text-xs text-muted-foreground">{job.target}</td>
									<td className="whitespace-nowrap px-3 py-2.5 text-xs text-muted-foreground">{new Date(job.created_at).toLocaleDateString()}</td>
									<td className="px-5 py-2.5 text-right"><StatusPill status={job.status} /></td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</Panel>
	);
}
