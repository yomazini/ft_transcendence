export function Gauge({ score, size = 96 }: { score: number; size?: number }) {
	const clamped = Math.max(0, Math.min(100, Math.round(score)));
	const r = 40;
	const c = 2 * Math.PI * r;
	const tone = clamped >= 55 ? "text-positive" : clamped <= 45 ? "text-negative" : "text-neutral";
	return (
		<svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`Score ${clamped} out of 100`}>
			<circle cx="50" cy="50" r={r} fill="none" strokeWidth="9" className="stroke-surface-raised" />
			<circle
				cx="50"
				cy="50"
				r={r}
				fill="none"
				strokeWidth="9"
				strokeLinecap="round"
				stroke="currentColor"
				className={tone}
				strokeDasharray={`${(clamped / 100) * c} ${c}`}
				transform="rotate(-90 50 50)"
			/>
			<text x="50" y="57" textAnchor="middle" className="fill-foreground font-mono text-[22px] font-medium">{clamped}</text>
		</svg>
	);
}
