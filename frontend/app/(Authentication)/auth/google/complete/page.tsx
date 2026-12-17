"use client";

import { OAuthCompletePage } from "@/components/auth/oauth-complete";
import { completeGoogleSignup } from "@/lib/auth";

export default function GoogleCompletePage() {
	return <OAuthCompletePage provider="Google" complete={completeGoogleSignup} />;
}
