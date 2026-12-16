import {
	Dialog,
	DialogTrigger,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
	DialogFooter,
	DialogClose
} from "@/components/ui/dialog";

import { TriangleAlert } from "lucide-react";
import { ReactElement, ReactNode } from "react";

import { Role } from "@/lib/auth";

interface RoleConfirmButtonProps {
	trigger: ReactElement;
	cancel: ReactElement;
	confirm: ReactElement;
	children?: ReactNode;
	title?: string;
	description?: string;
	role: Role | null;
	roles: Role[];
	danger?: boolean;
}

export function RoleConfirmButton({role, roles, trigger, cancel, confirm, title, description, children, danger = false}: RoleConfirmButtonProps)
{
	if (role === null || !roles.includes(role))
		return (<></>)
	return (
		<Dialog> 
			<DialogTrigger render={trigger}>
			</DialogTrigger>
			<DialogContent className={danger ? "border-negative/40" : ""}>
				<DialogHeader>
					{title && <DialogTitle className="flex items-center gap-2">{danger && <TriangleAlert className="size-4 text-negative" aria-hidden="true" />}{title}</DialogTitle>}
					{description && (<DialogDescription>{description}</DialogDescription>)}
				</DialogHeader>
				{children}
				<DialogFooter>
					<DialogClose render={cancel}/>			
					<DialogClose render={confirm}/>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
		
}