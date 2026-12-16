import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { FileSpreadsheet, FileText, MessageSquareText, Plus } from "lucide-react";
import { Panel } from "./panel";

export function QuickActions({ userId, onExport, onAsk, canExport }: { userId: string; onExport: (format: "CSV" | "XLSX") => void; onAsk: () => void; canExport: boolean }) {
	const tile = "flex flex-col items-center gap-1.5 rounded-xl border border-border bg-surface-raised/50 px-2 py-3 text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-40";
	const Icon = ({ icon: I }: { icon: LucideIcon }) => <I className="size-4 text-foreground" aria-hidden="true" />;
	return (
		<Panel title="Quick actions">
			<div className="grid grid-cols-4 gap-2">
				<Link href={`/${userId}/new_job`} className={tile}><Icon icon={Plus} />New</Link>
				<button type="button" className={tile} onClick={() => onExport("CSV")} disabled={!canExport}><Icon icon={FileText} />CSV</button>
				<button type="button" className={tile} onClick={() => onExport("XLSX")} disabled={!canExport}><Icon icon={FileSpreadsheet} />Excel</button>
				<button type="button" className={tile} onClick={onAsk} disabled={!canExport}><Icon icon={MessageSquareText} />Ask AI</button>
			</div>
		</Panel>
	);
}
