import type { ReactNode } from "react";

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
	return (
		<div className="flex flex-wrap items-end justify-between gap-4">
			<div className="min-w-0">
				<h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
				{description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
			</div>
			{actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
		</div>
	);
}

export function PageShell({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
	return <main className={`mx-auto flex w-full flex-col gap-5 px-1 py-2 sm:px-3 ${narrow ? "max-w-4xl" : "max-w-[1400px]"}`}>{children}</main>;
}
