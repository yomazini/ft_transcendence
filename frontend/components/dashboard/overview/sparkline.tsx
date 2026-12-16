export function Sparkline({ values, className = "text-chart-2" }: { values: number[]; className?: string }) {
	if (values.length < 2) {
		return <div className="h-8 w-20" aria-hidden="true" />;
	}
	const min = Math.min(...values);
	const max = Math.max(...values);
	const span = max - min || 1;
	const points = values
		.map((v, i) => `${(i / (values.length - 1)) * 80},${28 - ((v - min) / span) * 24}`)
		.join(" ");
	return (
		<svg viewBox="0 0 80 32" className={`h-8 w-20 ${className}`} aria-hidden="true">
			<polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}
