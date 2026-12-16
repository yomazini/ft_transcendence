import { useSyncExternalStore } from "react";
import { toast as sonner, type ExternalToast } from "sonner";

export type NoticeKind = "success" | "error";

export type Notice = {
	id: number;
	kind: NoticeKind;
	title: string;
	description?: string;
	at: number;
	read: boolean;
};

const MAX = 30;
let notices: Notice[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

function emit() {
	listeners.forEach((fn) => fn());
}

function push(kind: NoticeKind, title: string, options?: ExternalToast) {
	const description = typeof options?.description === "string" ? options.description : undefined;
	const twin = notices.find((n) => n.kind === kind && n.title === title && n.description === description);
	if (twin && Date.now() - twin.at < 3000) return false;
	notices = [{ id: nextId++, kind, title, description, at: Date.now(), read: false }, ...notices].slice(0, MAX);
	emit();
	return true;
}

export const toast = {
	success(title: string, options?: ExternalToast) {
		if (push("success", title, options)) sonner.success(title, options);
	},
	error(title: string, options?: ExternalToast) {
		if (push("error", title, options)) sonner.error(title, options);
	},
};

export function dismissNotice(id: number) {
	notices = notices.filter((n) => n.id !== id);
	emit();
}

export function clearNotices() {
	notices = [];
	emit();
}

export function markNoticesRead() {
	if (!notices.some((n) => !n.read)) return;
	notices = notices.map((n) => ({ ...n, read: true }));
	emit();
}

function subscribe(fn: () => void) {
	listeners.add(fn);
	return () => listeners.delete(fn);
}

const EMPTY: Notice[] = [];

export function useNotices() {
	return useSyncExternalStore(subscribe, () => notices, () => EMPTY);
}
