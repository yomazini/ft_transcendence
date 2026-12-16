const STATS = [
  { value: "4", label: "ways to point it at Reddit: post, subreddit, keyword, user" },
  { value: "−1 → +1", label: "mood score on every single comment" },
  { value: "2", label: "strategy frameworks in every report: SWOT and Blue Ocean" },
  { value: "3", label: "team roles: Admin, Analyst and Viewer" },
];

export function StatsSection() {
  return (
    <section className="border-b border-border">
      <dl className="mx-auto grid max-w-6xl grid-cols-2 divide-border px-6 lg:grid-cols-4 lg:divide-x">
        {STATS.map((s) => (
          <div key={s.label} className="flex flex-col-reverse py-10 lg:px-8 lg:first:pl-0">
            <dt className="mt-1 text-sm text-muted-foreground">{s.label}</dt>
            <dd className="font-mono text-3xl font-medium tracking-tight">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
