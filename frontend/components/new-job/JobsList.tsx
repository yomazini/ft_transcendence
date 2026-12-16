"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";

import { useJobsLive } from "@/hooks/useJobsLive";
import { useUserRole } from "@/hooks/useUserRole";
import { JobCard } from "./JobCard";

const FILTERS = [
	{ id: "all", label: "All" },
	{ id: "active", label: "In progress" },
	{ id: "done", label: "Done" },
	{ id: "failed", label: "Failed" },
] as const;

type Filter = (typeof FILTERS)[number]["id"];

export default function JobsList() {
	const { jobs, loading, error } = useJobsLive();
	const userId = useParams<{ "uuid-user": string }>()["uuid-user"];
	const role = useUserRole();
	const [filter, setFilter] = useState<Filter>("all");

	const visible = useMemo(() => jobs.filter((j) => {
		if (filter === "all") return true;
		if (filter === "active") return j.status === "queued" || j.status === "running" || j.status === "scraping";
		return j.status === filter;
	}), [jobs, filter]);

	return (
		<section className="rounded-2xl border border-border bg-card">
			<header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
				<div>
					<h2 className="text-sm font-semibold">Analyses</h2>
					<p className="mt-0.5 text-xs text-muted-foreground">{jobs.length} in your organization · updates live</p>
				</div>
				<div className="flex rounded-lg border border-border p-0.5" role="group" aria-label="Filter analyses">
					{FILTERS.map((f) => (
						<button
							key={f.id}
							type="button"
							aria-pressed={filter === f.id}
							onClick={() => setFilter(f.id)}
							className={`rounded-md px-2.5 py-1 text-xs font-medium ${filter === f.id ? "bg-surface-raised text-foreground" : "text-muted-foreground hover:text-foreground"}`}
						>
							{f.label}
						</button>
					))}
				</div>
			</header>
			<div className="p-2 pt-3">
				{loading ? (
					<ul className="flex flex-col gap-2 p-3" aria-busy="true">
						{[0, 1, 2].map((i) => <li key={i} className="h-14 animate-pulse rounded-xl bg-surface-raised" />)}
					</ul>
				) : error ? (
					<p className="p-3 text-sm text-negative">Could not load analyses: {error.message}</p>
				) : visible.length === 0 ? (
					<p className="p-3 text-sm text-muted-foreground">{jobs.length === 0 ? "No analyses yet. Start one above." : "Nothing matches this filter."}</p>
				) : (
					<ul className="flex flex-col">
						{visible.map((job) => <JobCard key={job.id} userId={userId} role={role} jobs={job} />)}
					</ul>
				)}
			</div>
		</section>
	);
}
