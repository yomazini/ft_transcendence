import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { io } from "socket.io-client";

import { JobItem, JobStatus, listJobs } from "@/lib/api/jobs";
import { getToken } from "@/lib/auth";
import { toast } from "@/lib/notify";

type JobEvent = {
	job_id: string
	status: JobStatus
	error?: string
}

export function useJobsLive()
{
	const client = useQueryClient()
	const {data, isLoading, error} = useQuery({queryKey: ["jobs"], queryFn: listJobs, retry: false})

	useEffect (() => {
		const socket = io({
			transports: ['websocket'],
			path: "/socket.io/",
			auth: {
				token: getToken()
			}
		});
		socket.io.on("reconnect", () => {
			client.invalidateQueries({queryKey: ["jobs"]});
			client.invalidateQueries({queryKey:["report"]});
		});
		socket.on("job:update",(event: JobEvent) => {
			const known = client.getQueryData<JobItem[]>(["jobs"])?.some((job) => job.id === event.job_id)
			if (!known) {
				client.invalidateQueries({queryKey: ["jobs"]})
				client.invalidateQueries({queryKey:["report"]})
				return
			}
			client.setQueryData(["jobs"], (oldjobs: JobItem[] | undefined) => {
				if (oldjobs === undefined) return
				
				let jobname: string = "uknown"
				const newjobs =  oldjobs.map((job) => {
					if (job.id !== event.job_id) return job
					jobname = job.name
					return {...job, status: event.status}
				})
				if (["done", "failed"].includes(event.status)) client.invalidateQueries({queryKey:["report", event.job_id]})
				if (event.status === "done") toast.success("Analysis finished", { description: `${jobname} is ready to read.` });
				else if (event.status === "failed") toast.error("Analysis failed", { description: `${jobname}: ${event.error ?? "unknown reason"}` });
				return newjobs
			})
		});
		return () => {
			socket.disconnect();
		};
	},[client]);

	return { jobs: data ?? [], loading: isLoading, error }
}
