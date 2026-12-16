import type { JobStatus } from "@/lib/api/jobs";

const STYLES: Record<JobStatus, string> = {
	done: "bg-positive/10 text-positive",
	failed: "bg-negative/10 text-negative",
	running: "bg-chart-2/15 text-chart-2",
	scraping: "bg-primary/10 text-primary",
	queued: "bg-neutral/15 text-muted-foreground",
};

export function StatusPill({ status }: { status: JobStatus }) {
	const live = status === "running" || status === "scraping";
	return (
		<span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${STYLES[status] ?? STYLES.queued}`}>
			<span className={`size-1.5 rounded-full bg-current ${live ? "animate-pulse" : ""}`} aria-hidden="true" />
			{status}
		</span>
	);
}
