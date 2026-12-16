import { getComments, type CommentRow, type CommentSort, type CommentTone } from "@/lib/api/comments";

const MAX_ROWS = 2000;
const BATCH = 100;

function cell(value: string | number | null | undefined): string {
	let text = value === null || value === undefined ? "" : String(value);
	if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
	return `"${text.replace(/"/g, '""')}"`;
}

export async function downloadCommentsCsv(
	jobId: string,
	fileName: string,
	filters: { sort: CommentSort; q: string; tone: CommentTone },
): Promise<number> {
	const rows: CommentRow[] = [];
	for (let offset = 0; offset < MAX_ROWS; offset += BATCH) {
		const page = await getComments(jobId, filters.sort, filters.q, BATCH, { offset, tone: filters.tone });
		rows.push(...page.comments);
		if (page.comments.length < BATCH) break;
	}
	const header = ["author", "upvotes", "sentiment", "comment", "reddit_link"].join(",");
	const lines = rows.map((r) =>
		[cell(r.author ?? "deleted"), cell(r.upvotes), cell((r.sentiment_score ?? 0).toFixed(3)), cell(r.text), cell(r.permalink ?? "")].join(","),
	);
	const blob = new Blob([`\uFEFF${header}\n${lines.join("\n")}`], { type: "text/csv;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = `${fileName.replace(/[^\w-]+/g, "_").slice(0, 60) || "comments"}.csv`;
	link.click();
	URL.revokeObjectURL(url);
	return rows.length;
}
