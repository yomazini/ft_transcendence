"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useJobsLive } from "@/hooks/useJobsLive";

export function JobSearch() {
	const router = useRouter();
	const userId = useParams<{ "uuid-user": string }>()["uuid-user"];
	const { jobs } = useJobsLive();
	const [query, setQuery] = useState("");
	const [open, setOpen] = useState(false);
	const [active, setActive] = useState(0);
	const input = useRef<HTMLInputElement>(null);

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				input.current?.focus();
				setOpen(true);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);

	const matches = useMemo(() => {
		const q = query.trim().toLowerCase();
		const list = q ? jobs.filter((j) => j.name.toLowerCase().includes(q) || j.target.toLowerCase().includes(q)) : jobs;
		return list.slice(0, 6);
	}, [jobs, query]);

	function go(id: string) {
		setOpen(false);
		setQuery("");
		input.current?.blur();
		router.push(`/${userId}/dashboard?job=${id}`);
	}

	return (
		<div className="relative w-full max-w-sm">
			<Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
			<input
				ref={input}
				type="search"
				role="combobox"
				aria-expanded={open && matches.length > 0}
				aria-controls="job-search-list"
				aria-label="Search analyses"
				placeholder="Search analyses…"
				value={query}
				onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(0); }}
				onFocus={() => setOpen(true)}
				onBlur={() => setTimeout(() => setOpen(false), 120)}
				onKeyDown={(e) => {
					if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, matches.length - 1)); }
					if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
					if (e.key === "Enter" && matches[active]) go(matches[active].id);
					if (e.key === "Escape") { setOpen(false); input.current?.blur(); }
				}}
				className="h-9 w-full rounded-xl border border-border bg-card pl-9 pr-14 text-sm outline-none placeholder:text-muted-foreground focus:border-ring"
			/>
			<kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded-md border border-border px-1.5 font-mono text-[10px] text-muted-foreground">⌘K</kbd>
			{open && matches.length > 0 && (
				<ul id="job-search-list" role="listbox" className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-xl border border-border bg-popover p-1 shadow-lg">
					{matches.map((j, i) => (
						<li key={j.id} role="option" aria-selected={i === active}>
							<button
								type="button"
								onMouseDown={(e) => e.preventDefault()}
								onClick={() => go(j.id)}
								className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm ${i === active ? "bg-surface-raised" : "hover:bg-surface-raised"}`}
							>
								<span className="truncate text-foreground">{j.name}</span>
								<span className="truncate font-mono text-[11px] text-muted-foreground">{j.target}</span>
							</button>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
