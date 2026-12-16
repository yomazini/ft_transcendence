"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";

import type { JobMode } from "@/lib/api/createJob";
import { useCreateJob } from "@/hooks/useCreateJob";
import { useUserRole } from "@/hooks/useUserRole";
import { checkInput, notifyUser } from "@/lib/new-job-utilities";
import { MODES, modeOf } from "./modes";

export default function NewJobCard() {
	const [mode, setMode] = useState<JobMode>("post");
	const [target, setTarget] = useState("");
	const createJob = useCreateJob();
	const role = useUserRole();
	const current = modeOf(mode);

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const result = checkInput(target.trim(), mode);
		if (result === null) return;
		try {
			await createJob.mutateAsync({ mode, target: result });
			setTarget("");
		} catch (err) {
			notifyUser(err instanceof Error ? err.message : "Something went wrong", false);
		}
	}

	if (role !== "Admin" && role !== "Analyst") {
		return (
			<section className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">
				Viewers can read reports. Ask an Admin or Analyst to start a new analysis.
			</section>
		);
	}

	return (
		<section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
			<h2 className="text-sm font-semibold">What should RedditLens read?</h2>
			<p className="mt-0.5 text-xs text-muted-foreground">Pick a source. The analysis runs in the background; you can leave this page.</p>

			<div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4" role="radiogroup" aria-label="Source type">
				{MODES.map((m) => {
					const selected = m.value === mode;
					return (
						<button
							key={m.value}
							type="button"
							role="radio"
							aria-checked={selected}
							onClick={() => setMode(m.value)}
							className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ${selected ? "border-primary/60 bg-accent" : "border-border hover:bg-surface-raised"}`}
						>
							<span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${selected ? "bg-primary text-primary-foreground" : "bg-surface-raised text-muted-foreground"}`}>
								<m.icon className="size-4" aria-hidden="true" />
							</span>
							<span className="min-w-0">
								<span className="block text-sm font-medium text-foreground">{m.label}</span>
								<span className="block text-xs leading-snug text-muted-foreground">{m.hint}</span>
							</span>
						</button>
					);
				})}
			</div>

			<form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
				<label className="relative flex-1">
					<span className="sr-only">{current.label}</span>
					<current.icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
					<input
						name="target"
						value={target}
						onChange={(e) => setTarget(e.target.value)}
						placeholder={current.placeholder}
						autoComplete="off"
						className="h-11 w-full rounded-xl border border-border bg-background pl-9 pr-3 font-mono text-sm outline-none placeholder:text-muted-foreground focus:border-ring"
					/>
				</label>
				<button
					type="submit"
					disabled={createJob.isPending || !target.trim()}
					className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#AB4410] px-5 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-[background-color,transform] duration-150 hover:bg-[#C2410C] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60"
				>
					{createJob.isPending ? <><LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> Starting…</> : <>Start analysis <ArrowRight className={`size-4 transition-transform duration-200 ease-out group-hover:translate-x-1 group-focus-visible:translate-x-1 group-active:translate-x-2 ${target.trim() ? "motion-safe:animate-[nudge_1.6s_ease-in-out_infinite] group-hover:animate-none" : ""}`} aria-hidden="true" /></>}
				</button>
			</form>
		</section>
	);
}
