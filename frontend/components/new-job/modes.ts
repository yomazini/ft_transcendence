import type { LucideIcon } from "lucide-react";
import { AtSign, Hash, Link2, Search } from "lucide-react";
import type { JobMode } from "@/lib/api/createJob";

export const MODES: { value: JobMode; label: string; hint: string; placeholder: string; icon: LucideIcon }[] = [
	{ value: "post", label: "Post", hint: "One thread and all its replies", placeholder: "https://www.reddit.com/r/.../comments/...", icon: Link2 },
	{ value: "subreddit", label: "Subreddit", hint: "The latest threads of a community", placeholder: "r/freelance", icon: Hash },
	{ value: "keyword", label: "Keyword", hint: "Every thread that mentions a phrase", placeholder: "invoicing app", icon: Search },
	{ value: "user", label: "User", hint: "Comments written by one account", placeholder: "user/spez", icon: AtSign },
];

export function modeOf(value: string) {
	return MODES.find((m) => m.value === value) ?? MODES[0];
}
