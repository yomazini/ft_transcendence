"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { clearToken, getMe, getToken, homePath, isAuthError } from "@/lib/auth";

const noSubscribe = () => () => {};

export function RedirectIfLoggedIn() {
	const router = useRouter();
	const hasToken = useSyncExternalStore(noSubscribe, () => !!getToken(), () => null);
	const [tokenRejected, setTokenRejected] = useState(false);

	useEffect(() => {
		if (!hasToken) return;

		let stillOnPage = true;
		// GET /api/auth/me
		getMe().then((user) => {
			if (stillOnPage) { router.replace(homePath(user.id)); }
		}).catch((err) => {
			if (isAuthError(err)) { clearToken(); }
			if (stillOnPage) { setTokenRejected(true); }
		});
		return () => {
			stillOnPage = false;
		}
	}, [hasToken, router]);

	const checking = hasToken !== false && !tokenRejected;
	return checking ? <div className="fixed inset-0 z-50 bg-background" /> : null;
}