import { cn } from "@/lib/utils";

function hashOf(seed: string): number[] {
	const bytes: number[] = [];
	let h = 2166136261;
	for (let round = 0; round < 4; round++) {
		for (let i = 0; i < seed.length; i++) {
			h ^= seed.charCodeAt(i) + round;
			h = Math.imul(h, 16777619);
		}
		bytes.push((h >>> 24) & 255, (h >>> 16) & 255, (h >>> 8) & 255, h & 255);
	}
	return bytes;
}

export function Identicon({ seed, size = 36, className, label }: { seed: string; size?: number; className?: string; label?: string }) {
	const bytes = hashOf(seed || "?");
	const hue = Math.round((bytes[0] / 255) * 360);
	const color = `hsl(${hue} 62% 52%)`;
	const cells: { x: number; y: number }[] = [];
	for (let y = 0; y < 5; y++) {
		for (let x = 0; x < 3; x++) {
			if (bytes[1 + y * 3 + x] % 2 === 0) {
				cells.push({ x, y });
				if (x < 2) cells.push({ x: 4 - x, y });
			}
		}
	}
	return (
		<svg
			viewBox="-1 -1 7 7"
			width={size}
			height={size}
			className={cn("shrink-0 rounded-full bg-surface-raised ring-1 ring-border", className)}
			role={label ? "img" : undefined}
			aria-label={label}
			aria-hidden={label ? undefined : true}
		>
			{cells.map((c) => (
				<rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width="1.02" height="1.02" fill={color} />
			))}
		</svg>
	);
}
