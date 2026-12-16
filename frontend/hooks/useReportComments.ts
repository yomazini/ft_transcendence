"use client";

import { useQuery } from "@tanstack/react-query";
import { getComments, type CommentSort } from "@/lib/api/comments";

export function useReportComments(jobId: string | null, sort: CommentSort = "top", q = "", limit = 6) {
	const { data, isLoading, error } = useQuery({
		queryKey: ["comments", jobId, sort, q, limit],
		queryFn: () => getComments(jobId as string, sort, q, limit),
		enabled: !!jobId,
		retry: false,
	});
	return { summary: data ?? null, loading: !!jobId && isLoading, error: error as Error | null };
}
