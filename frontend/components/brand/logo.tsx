import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
	return (
		<svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} aria-hidden="true">
			<rect width="32" height="32" rx="8" fill="#AB4410" />
			<circle cx="14" cy="14" r="7.5" fill="none" strokeWidth="2.6" stroke="#FFFFFF" />
			<path d="M19.6 19.6 25 25" strokeWidth="3" strokeLinecap="round" stroke="#FFFFFF" />
			<rect x="10.2" y="14.4" width="2" height="3.4" rx="1" fill="#FFFFFF" />
			<rect x="13" y="12.2" width="2" height="5.6" rx="1" fill="#FFFFFF" />
			<rect x="15.8" y="10" width="2" height="7.8" rx="1" fill="#FFFFFF" />
		</svg>
	);
}

export function Logo({ className, markClassName }: { className?: string; markClassName?: string }) {
	return (
		<span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
			<LogoMark className={markClassName} />
			<span>
				Reddit<span className="text-[#AB4410]">Lens</span>
			</span>
		</span>
	);
}
