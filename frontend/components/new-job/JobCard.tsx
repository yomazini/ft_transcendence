import { useState } from "react";
import { Edit, RefreshCw, Trash2 } from "lucide-react"
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";

import type { JobItem } from "@/lib/api/jobs";
import { useDeleteJobById } from "@/hooks/useDeleteJobById";
import { notifyUser } from "@/lib/new-job-utilities";
import { useUpdateJobById } from "@/hooks/useUpdateJobById";
import { Role } from "@/lib/auth";
import { useUpdateJobNameById } from "@/hooks/useUpdateJobName";
import { RoleConfirmButton } from "./RoleConfirmButton";
import { StatusPill } from "@/components/dashboard/overview/status-pill";
import { modeOf } from "./modes";

interface JobCardProps {
	userId: string
	role: Role | null
	jobs: JobItem
}

export function JobCard({ userId, role, jobs }: JobCardProps) {
	const [newName, setNewName] = useState("")
	const [allow, setAllow] = useState(false)
	const deleteJob = useDeleteJobById()
	const updateJob = useUpdateJobById()
	const updateJobName = useUpdateJobNameById()
	const { status, mode, created_at, id, name } = jobs;

	async function deleteButton() {
		try {
			await deleteJob.mutateAsync(id);
		} catch (err) {
			if (err instanceof Error) notifyUser(err.message, false)
			else notifyUser("Something went wrong", false)
		}
	}

	async function updateButton() {
		try {
			await updateJob.mutateAsync(id);
		} catch (err) {
			if (err instanceof Error) notifyUser(err.message, false)
			else notifyUser("Something went wrong", false)
		}
	}

	async function editName(name:string) {
		try {
			await updateJobName.mutateAsync({id, name});
		} catch (err) {
			if (err instanceof Error) notifyUser(err.message, false)
			else notifyUser("Something went wrong", false)
		}
	}

	const Mode = modeOf(mode).icon;
	const finished = status === "failed" || status === "done";

	return (
		<li className="group flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-surface-raised/60">
			<span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-raised text-muted-foreground">
				<Mode className="size-4" aria-hidden="true" />
			</span>
			<Link href={`/${userId}/dashboard?job=${id}`} className="min-w-0 flex-1">
				<span className="block truncate text-sm font-medium text-foreground group-hover:text-primary">{name}</span>
				<span className="block truncate text-xs text-muted-foreground">
					<span className="capitalize">{mode}</span> ·{" "}
					<time dateTime={created_at.replace(" ", "T")}>{new Date(created_at.replace(" ", "T")).toLocaleString()}</time>
				</span>
			</Link>
			<StatusPill status={status} />
			<div className={`flex shrink-0 justify-end gap-0.5 ${finished ? "" : "invisible"}`}>
				<RoleConfirmButton
					role={role} roles={["Admin", "Analyst"]}
					trigger={<Button variant="ghost" size="icon" aria-label={`Rename ${name}`}><Edit /></Button>}
					cancel={<Button variant="outline">Cancel</Button>}
					confirm={
						<Button disabled={!allow} onClick={async () => {
							await editName(newName);
							setNewName("");
							setAllow(false);
						}}>
							Save
						</Button>
					}
					title="Rename analysis"
					description="Letters, numbers, spaces, - and _ only."
				>
					<Input maxLength={40} value={newName} placeholder={name} onChange={(val) => {
						setNewName(val.target.value);
						setAllow(val.target.value.trim() !== "" && /^[a-zA-Z0-9 _-]+$/.test(val.target.value.trim()));
					}} />
				</RoleConfirmButton>
				<RoleConfirmButton
					role={role} roles={["Admin", "Analyst"]}
					trigger={<Button variant="ghost" size="icon" aria-label={`Run ${name} again`}><RefreshCw /></Button>}
					cancel={<Button variant="outline">Cancel</Button>}
					confirm={<Button onClick={updateButton}>Run again</Button>}
					title="Run this analysis again?"
					description="It scrapes Reddit again and writes a new report. This can take a few minutes."
				/>
				<RoleConfirmButton
					role={role} roles={["Admin"]}
					trigger={<Button variant="ghost" size="icon" className="hover:text-negative" aria-label={`Delete ${name}`}><Trash2 /></Button>}
					cancel={<Button variant="outline">Cancel</Button>}
					confirm={<Button variant="destructive" onClick={deleteButton}>Delete forever</Button>}
					title="Delete this analysis?"
					description="Its comments and reports are deleted for good. This cannot be undone."
					danger={true}
				/>
			</div>
		</li>
	)
}
