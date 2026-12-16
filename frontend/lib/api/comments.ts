import { authHeaders } from "@/lib/auth";

export type CommentSort = "top" | "positive" | "negative";

export interface CommentRow {
	id: string;
	text: string;
	author: string | null;
	upvotes: number;
	sentiment_score: number | null;
	created_at: string;
}

export interface CommentsSummary {
	total: number;
	positive: number;
	neutral: number;
	negative: number;
	average: number;
	comments: CommentRow[];
}

export async function getComments(jobId: string, sort: CommentSort = "top", q = "", limit = 6): Promise<CommentsSummary> {
	const params = new URLSearchParams({ sort, limit: String(limit) });
	if (q.trim()) params.set("q", q.trim());
	const response = await fetch(`/api/reporting/${jobId}/comments?${params.toString()}`, { headers: authHeaders() });
	if (!response.ok) {
		throw new Error(`Could not load comments (${response.status})`);
	}
	return response.json();
}
