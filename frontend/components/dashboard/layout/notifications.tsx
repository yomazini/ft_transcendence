"use client";

import { Bell, CircleAlert, CircleCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { clearNotices, dismissNotice, markNoticesRead, useNotices } from "@/lib/notify";

function timeAgo(at: number) {
	const s = Math.round((Date.now() - at) / 1000);
	if (s < 60) return "just now";
	if (s < 3600) return `${Math.floor(s / 60)} min ago`;
	return `${Math.floor(s / 3600)} h ago`;
}

export function Notifications() {
	const notices = useNotices();
	const unread = notices.filter((n) => !n.read).length;

	return (
		<DropdownMenu onOpenChange={(open) => { if (!open) markNoticesRead(); }}>
			<DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="relative" aria-label={unread ? `Notifications, ${unread} new` : "Notifications"} />}>
				<Bell className="size-4" />
				{unread > 0 && (
					<span className="absolute right-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] leading-4 text-primary-foreground">
						{unread > 9 ? "9+" : unread}
					</span>
				)}
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-80 p-0">
				<div className="flex items-center justify-between border-b border-border px-3 py-2.5">
					<span className="text-sm font-semibold">Notifications</span>
					{notices.length > 0 && (
						<button type="button" onClick={clearNotices} className="text-xs text-muted-foreground hover:text-foreground">
							Clear all
						</button>
					)}
				</div>
				{notices.length === 0 ? (
					<p className="px-3 py-8 text-center text-sm text-muted-foreground">You are all caught up.</p>
				) : (
					<ul className="max-h-96 overflow-y-auto py-1">
						{notices.map((n) => {
							const Icon = n.kind === "success" ? CircleCheck : CircleAlert;
							return (
								<li key={n.id} className="group flex items-start gap-2.5 px-3 py-2 hover:bg-surface-raised/60">
									<Icon className={`mt-0.5 size-4 shrink-0 ${n.kind === "success" ? "text-positive" : "text-negative"}`} aria-hidden="true" />
									<div className="min-w-0 flex-1">
										<p className="text-sm font-medium">
											{n.title}
											{!n.read && <span className="ml-1.5 inline-block size-1.5 rounded-full bg-primary align-middle" aria-label="new" />}
										</p>
										{n.description && <p className="text-xs leading-snug text-muted-foreground">{n.description}</p>}
										<p className="mt-0.5 text-[11px] text-muted-foreground">{timeAgo(n.at)}</p>
									</div>
									<button
										type="button"
										onClick={() => dismissNotice(n.id)}
										aria-label={`Remove notification: ${n.title}`}
										className="rounded-md p-1 text-muted-foreground hover:bg-surface-raised hover:text-foreground"
									>
										<X className="size-3.5" />
									</button>
								</li>
							);
						})}
					</ul>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
