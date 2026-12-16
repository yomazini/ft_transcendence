const SEGMENTS = [
	{ key: "positive", label: "Positive", bar: "bg-positive", dot: "bg-positive" },
	{ key: "neutral", label: "Neutral", bar: "bg-neutral", dot: "bg-neutral" },
	{ key: "negative", label: "Negative", bar: "bg-negative", dot: "bg-negative" },
] as const;

export function SentimentBar({ positive, neutral, negative }: { positive: number; neutral: number; negative: number }) {
	const counts = { positive, neutral, negative };
	const total = positive + neutral + negative;
	if (total === 0) return null;
	const share = (n: number) => Math.round((n / total) * 100);

	return (
		<figure className="mb-5">
			<div
				className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-raised"
				role="img"
				aria-label={`${share(positive)}% positive, ${share(neutral)}% neutral, ${share(negative)}% negative`}
			>
				{SEGMENTS.map((s) =>
					counts[s.key] > 0 ? <div key={s.key} className={s.bar} style={{ width: `${(counts[s.key] / total) * 100}%` }} /> : null,
				)}
			</div>
			<figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
				{SEGMENTS.map((s) => (
					<span key={s.key} className="inline-flex items-center gap-1.5">
						<span className={`size-2 rounded-full ${s.dot}`} aria-hidden="true" />
						{s.label}
						<span className="font-mono text-foreground">{share(counts[s.key])}%</span>
						<span className="font-mono">({counts[s.key]})</span>
					</span>
				))}
			</figcaption>
		</figure>
	);
}
