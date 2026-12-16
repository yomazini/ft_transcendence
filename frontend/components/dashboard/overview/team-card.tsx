import Link from "next/link";
import { Identicon } from "@/components/brand/identicon";
import { useMembers } from "@/hooks/useMembers";
import { Panel } from "./panel";

export function TeamCard({ userId }: { userId: string }) {
	const { members, loading } = useMembers();
	return (
		<Panel
			title="Team"
			subtitle={loading ? "Loading…" : `${members.length} member${members.length === 1 ? "" : "s"}`}
			action={<Link href={`/${userId}/members`} className="text-xs font-medium text-primary hover:underline">Manage</Link>}
		>
			<ul className="flex flex-col gap-3">
				{members.slice(0, 5).map((m) => (
					<li key={m.id} className="flex items-center gap-3">
						<Identicon seed={m.id} size={30} />
						<span className="min-w-0 flex-1 truncate text-sm text-foreground">{m.email}</span>
						<span className="rounded-full bg-surface-raised px-2 py-0.5 text-[11px] text-muted-foreground">{m.role}</span>
					</li>
				))}
			</ul>
		</Panel>
	);
}
