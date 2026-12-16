import NewJobCard from "@/components/new-job/NewJobCard";
import JobsList from "@/components/new-job/JobsList";
import { PageHeader, PageShell } from "@/components/dashboard/overview/page-header";

export default function NewJob() {
	return (
		<PageShell narrow>
			<PageHeader title="Analyses" description="Start a new analysis or open one you already ran." />
			<NewJobCard />
			<JobsList />
		</PageShell>
	);
}
