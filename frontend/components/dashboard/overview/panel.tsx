import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Panel({ title, subtitle, action, className, children }: { title: string; subtitle?: string; action?: ReactNode; className?: string; children: ReactNode }) {
	return (
		<section className={cn("flex min-w-0 flex-col rounded-2xl border border-border bg-card", className)}>
			<header className="flex items-start justify-between gap-3 px-5 pt-5">
				<div className="min-w-0">
					<h2 className="text-sm font-semibold text-foreground">{title}</h2>
					{subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
				</div>
				{action}
			</header>
			<div className="flex min-w-0 flex-1 flex-col p-5 pt-4">{children}</div>
		</section>
	);
}
