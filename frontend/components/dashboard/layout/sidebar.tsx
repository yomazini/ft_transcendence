"use client";
import Link from "next/link"
import { LogoMark } from "@/components/brand/logo";
import {
	CreditCard,
	LayoutDashboard,
	MessagesSquare,
	Radar,
	Users,
	ChevronRight,
	ChevronDown,
} from "lucide-react"

import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useCurrentUser } from "@/hooks/useCurrentUser"

import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useJobsLive } from "@/hooks/useJobsLive";
import { useState } from "react";

const dashboardItems = [
	{ title: "Overview", page: "dashboard", icon: LayoutDashboard },
	{ title: "Analyses", page: "new_job", icon: Radar, badge: "running" as const },
	{ title: "Comments", page: "comments", icon: MessagesSquare },
	{ title: "Members", page: "members", icon: Users },
	{ title: "Billing", page: "billing", icon: CreditCard, adminOnly: true },
]

const DOT: Record<string, string> = {
	done: "bg-positive",
	failed: "bg-negative",
	running: "bg-chart-2 animate-pulse",
	scraping: "bg-primary animate-pulse",
	queued: "bg-neutral",
}


export function AppSidebar() {
	const pathname = usePathname();
	const [isOpen, setOpen] = useState<boolean>(true)
	const userId = useParams<{ "uuid-user": string }>()["uuid-user"];
	const { jobs = [], loading: loading, error } = useJobsLive();
	const selectedJob = useSearchParams().get("job");
	const { user } = useCurrentUser();
	const visibleItems = dashboardItems.filter((item) => !item.adminOnly || user?.role === "Admin");
	const runningCount = jobs.filter((j) => j.status === "running" || j.status === "scraping" || j.status === "queued").length;

	return (
		<Sidebar
			variant="sidebar"
			collapsible="icon"
			className="border-r border-sidebar-border"
		>
			<SidebarHeader className="border-b">
				<Link href="/">


					<div className="flex h-14 items-center gap-3 px-1">
						<LogoMark className="size-8 shrink-0" />

						<div className="flex flex-1 flex-col pl-1 group-data-[collapsible=icon]:hidden">
							<span className="text-sm font-semibold">
								RedditLens
							</span>

							<span className="text-[11px] text-muted-foreground">
								{user?.role ?? "Workspace"}
							</span>
						</div>
					</div>
				</Link>
			</SidebarHeader>

			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupLabel>
						Workspace
					</SidebarGroupLabel>

					<SidebarGroupContent>
						<SidebarMenu className="gap-1">
							{visibleItems.map((item) => {
								const href = `/${userId}/${item.page}`;
								return (
									<SidebarMenuButton
										tooltip={item.title}
										isActive={pathname === href}
										render={<Link href={href} />}
										className="rounded-lg text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-foreground [&[data-active=true]>svg]:text-primary"
									>
										<item.icon />
										<span>{item.title}</span>
										{item.badge === "running" && runningCount > 0 && (
											<span className="ml-auto rounded-full bg-primary/15 px-1.5 font-mono text-[10px] font-medium text-primary group-data-[collapsible=icon]:hidden">
												{runningCount}
											</span>
										)}
									</SidebarMenuButton>
								);
							})}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
				<SidebarGroup className="group-data-[collapsible=icon]:hidden">
					<Collapsible open={isOpen} onOpenChange={setOpen}>
						<CollapsibleTrigger className="w-full">
								<SidebarMenuButton className="text-sm w-full">
									Recent jobs
									{isOpen ?
										<ChevronDown
											className="ml-auto transition-transform duration-200"
										/> :
										<ChevronRight
											className="ml-auto transition-transform duration-200"
										/>
									}
								</SidebarMenuButton>
						</CollapsibleTrigger>

						<CollapsibleContent>
							<SidebarGroupContent>
								<SidebarMenu className="gap-1.5 px-2">
									{loading ? (
										<div className="flex items-center justify-center">
											<p className="px-2 text-xs text-muted-foreground">Loading…</p>
										</div>
									) : error ? (
										<div>
											<p className="px-2 text-xs text-negative">Could not load analyses</p>
										</div>
									) : (
										jobs.slice(0, 8).map((report) => (
											<SidebarMenuItem
												key={report.id}
												className="group relative"
											>

												<SidebarMenuButton
													className="report-menu-button"
													isActive={selectedJob === report.id}
													render={<Link href={`/${userId}/dashboard?job=${report.id}`} />}
												>
													<span className={`size-1.5 shrink-0 rounded-full ${DOT[report.status] ?? "bg-neutral"}`} aria-hidden="true" />
													<span className="truncate">{report.name}</span>
												</SidebarMenuButton>
											</SidebarMenuItem>
										))
									)}
								</SidebarMenu>
							</SidebarGroupContent>
						</CollapsibleContent>
					</Collapsible>
				</SidebarGroup>

			</SidebarContent>


		</Sidebar>
	)
}