"use client";

import { useQuery } from "@tanstack/react-query";
import { getMe, getToken, isAuthError } from "@/lib/auth";

export function useCurrentUser() {

	const { data: user, isLoading, error } = useQuery(
		{
		queryKey: ["me"],
		queryFn: getMe,
		retry: (count, err) => !isAuthError(err) && count < 4,
		retryDelay: (attempt) => Math.min(2000 * 2 ** attempt, 15000),
		enabled: typeof window !== "undefined" && !!getToken(),
		}
	);

	const name = user?.email.split("@")[0] ?? "";
	const initials = name.slice(0, 2).toUpperCase();

	return { user: user ?? null, name, initials, loading: isLoading, error: isAuthError(error) };
}
