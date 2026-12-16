import { Link2 } from "lucide-react";

function StepPaste() {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2.5 font-mono text-xs text-muted-foreground">
      <Link2 className="size-3.5 shrink-0 text-primary" />
      <span className="truncate">reddit.com/r/freelance/comments/…</span>
    </div>
  );
}

function StepScore() {
  const rows = [
    { t: "Love how fast invoices go out", s: "+0.72", c: "text-positive" },
    { t: "Support never answers", s: "−0.58", c: "text-negative" },
    { t: "It works, nothing special", s: "+0.02", c: "text-muted-foreground" },
  ];
  return (
    <ul className="space-y-1.5">
      {rows.map((r) => (
        <li key={r.t} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2 text-xs">
          <span className="truncate">{r.t}</span>
          <span className={`font-mono ${r.c}`}>{r.s}</span>
        </li>
      ))}
    </ul>
  );
}

function StepReport() {
  return (
    <div className="rounded-lg border border-border bg-background p-3 text-xs">
      <p className="font-medium">Build first</p>
      <p className="mt-1 text-muted-foreground">A cheaper team plan. 64 comments mention price, mood −0.31.</p>
    </div>
  );
}

const STEPS = [
  { n: "01", title: "Paste a link", text: "A post, a whole subreddit, a keyword or a user. That is the only input.", visual: <StepPaste /> },
  { n: "02", title: "Every comment gets a score", text: "RedditLens collects the full reply tree and rates each comment from −1 to +1.", visual: <StepScore /> },
  { n: "03", title: "Read the report", text: "A SWOT, a Blue Ocean grid and the features people ask for, ranked.", visual: <StepReport /> },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="border-b border-border py-24">
      <div className="mx-auto max-w-6xl px-6">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">How it works</p>
        <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">Three steps. You only do the first one.</h2>
        <ol className="mt-12 grid gap-4 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="flex flex-col rounded-2xl border border-border bg-card p-6">
              <span className="font-mono text-sm text-primary">{s.n}</span>
              <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              <div className="mt-6 flex-1 content-end">{s.visual}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
