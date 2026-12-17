"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { saveToken, homePath } from "@/lib/auth";

export function OAuthDonePage() {
	const router = useRouter();

	useEffect(() => {
		const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
		if (!token) {
			router.replace("/login");
			return;
		}
		saveToken(token, true);

		fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
			.then((response) => (response.ok ? response.json() : Promise.reject()))
			.then((user: { id: string }) => router.replace(homePath(user.id)))
			.catch(() => router.replace("/login"));
	}, [router]);

	return <p className="p-8 text-center text-muted-foreground">Signing you in…</p>;
}
