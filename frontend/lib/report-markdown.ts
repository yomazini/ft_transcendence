import type { ReportDetails, ReportItem } from "@/app/types/report";
import { itemText } from "@/components/dashboard/overview/report-text";

function list(items: ReportItem[] | undefined): string {
	const lines = (items ?? []).map(itemText).filter(Boolean);
	return lines.length ? lines.map((line) => `- ${line}`).join("\n") : "- None";
}

export function reportToMarkdown(report: ReportDetails, job: { name: string; target: string } | null): string {
	const strategy = report.blue_ocean?.strategy ?? report.blue_ocean;
	const features = report.blue_ocean?.features ?? [];
	const parts = [
		`# ${job?.name ?? "RedditLens report"}`,
		job ? `Source: ${job.target}` : "",
		"## SWOT",
		`### Strengths\n${list(report.swot?.strengths)}`,
		`### Weaknesses\n${list(report.swot?.weaknesses)}`,
		`### Opportunities\n${list(report.swot?.opportunities)}`,
		`### Threats\n${list(report.swot?.threats)}`,
		"## Blue Ocean",
		`### Eliminate\n${list(strategy?.eliminate)}`,
		`### Reduce\n${list(strategy?.reduce)}`,
		`### Raise\n${list(strategy?.raise)}`,
		`### Create\n${list(strategy?.create)}`,
		features.length
			? `## Features to build\n${features.map((f) => `- **${f.name}** (${f.priority}): ${f.justification}`).join("\n")}`
			: "",
		report.conclusion ? `## Conclusion\n${report.conclusion}` : "",
		"_Made with RedditLens_",
	];
	return parts.filter(Boolean).join("\n\n");
}
