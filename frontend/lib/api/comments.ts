import { authHeaders } from "@/lib/auth";

export type CommentSort = "top" | "positive" | "negative";
export type CommentTone = "all" | "positive" | "neutral" | "negative";

export interface CommentRow {
	id: string;
	text: string;
	author: string | null;
	upvotes: number;
	sentiment_score: number | null;
	created_at: string;
	permalink?: string | null;
}

export interface CommentsSummary {
	total: number;
	positive: number;
	neutral: number;
	negative: number;
	average: number;
	matching?: number;
	comments: CommentRow[];
}

export async function getComments(
	jobId: string,
	sort: CommentSort = "top",
	q = "",
	limit = 6,
	options: { offset?: number; tone?: CommentTone } = {},
): Promise<CommentsSummary> {
	const params = new URLSearchParams({ sort, limit: String(limit) });
	if (q.trim()) params.set("q", q.trim());
	if (options.offset) params.set("offset", String(options.offset));
	if (options.tone && options.tone !== "all") params.set("tone", options.tone);
	const response = await fetch(`/api/reporting/${jobId}/comments?${params.toString()}`, { headers: authHeaders() });
	if (!response.ok) {
		throw new Error(`Could not load comments (${response.status})`);
	}
	return response.json();
}
