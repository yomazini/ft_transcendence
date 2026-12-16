import type { ReportItem } from "@/app/types/report";

export function itemText(value: ReportItem | unknown): string {
	if (typeof value === "string") return value;
	if (value && typeof value === "object") {
		const item = value as { point?: string; action?: string; text?: string };
		return item.point ?? item.action ?? item.text ?? "";
	}
	return "";
}

export function sentimentLabel(score: number): "positive" | "neutral" | "negative" {
	if (score >= 0.05) return "positive";
	if (score <= -0.05) return "negative";
	return "neutral";
}
