"use client";

import { OAuthCompletePage } from "@/components/auth/oauth-complete";
import { completeFortyTwoSignup } from "@/lib/auth";

export default function FortyTwoCompletePage() {
	return <OAuthCompletePage provider="42" complete={completeFortyTwoSignup} />;
}
