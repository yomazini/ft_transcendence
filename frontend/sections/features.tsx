import type { ReactNode } from "react";
import { ArrowBigUp, Bot } from "lucide-react";

const MOOD = [0.06, -0.04, 0.02, -0.12, -0.08, 0.05, 0.1, 0.07, 0.15, 0.12, 0.2];

function MoodVisual() {
  const pts = MOOD.map((v, i) => `${(i / (MOOD.length - 1)) * 320},${80 - v * 180}`).join(" ");
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-baseline justify-between">
        <p className="text-sm font-semibold">Mood over 11 runs</p>
        <p className="font-mono text-sm text-positive">+0.14 since run #1</p>
      </div>
      <svg viewBox="0 0 320 120" className="mt-4 h-36 w-full">
        <line x1="0" y1="80" x2="320" y2="80" stroke="var(--neutral)" strokeDasharray="4 4" />
        <polyline points={pts} fill="none" stroke="var(--chart-2)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {MOOD.map((v, i) => <circle key={i} cx={(i / (MOOD.length - 1)) * 320} cy={80 - v * 180} r="3" fill="var(--chart-2)" />)}
      </svg>
      <div className="mt-3 flex h-2 overflow-hidden rounded-full">
        <div className="w-[24%] bg-negative" /><div className="w-[29%] bg-neutral" /><div className="w-[47%] bg-positive" />
      </div>
      <p className="mt-2 flex justify-between text-[11px] text-muted-foreground"><span>24% negative</span><span>47% positive</span></p>
    </div>
  );
}

function FixVisual() {
  const ideas = [
    { n: 1, name: "One plan for small teams", p: "High priority", c: "bg-primary/10 text-primary" },
    { n: 2, name: "Mobile invoice capture", p: "Medium priority", c: "bg-warning/10 text-warning" },
    { n: 3, name: "Slack notifications", p: "Low priority", c: "bg-surface-raised text-muted-foreground" },
  ];
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="text-sm font-semibold">What to build next</p>
      <ol className="mt-4 space-y-2">
        {ideas.map((i) => (
          <li key={i.n} className={`flex items-center gap-3 rounded-xl border p-3 ${i.n === 1 ? "border-primary/40" : "border-border"}`}>
            <span className={`flex size-7 items-center justify-center rounded-lg font-mono text-xs ${i.n === 1 ? "bg-primary text-primary-foreground" : "bg-surface-raised text-muted-foreground"}`}>{i.n}</span>
            <span className="flex-1 text-sm font-medium">{i.name}</span>
            <span className={`rounded-full px-2 py-0.5 text-[11px] ${i.c}`}>{i.p}</span>
          </li>
        ))}
      </ol>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[{ f: "Price", v: 31, c: "var(--negative)" }, { f: "Support", v: 52, c: "var(--warning)" }, { f: "Speed", v: 84, c: "var(--positive)" }].map((x) => (
          <div key={x.f} className="flex flex-col items-center rounded-xl border border-border py-3">
            <svg viewBox="0 0 40 40" className="size-12 -rotate-90">
              <circle cx="20" cy="20" r="16" fill="none" stroke="var(--surface-raised)" strokeWidth="4" />
              <circle cx="20" cy="20" r="16" fill="none" stroke={x.c} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${(x.v / 100) * 100.5} 100.5`} />
            </svg>
            <p className="mt-1 text-xs font-medium">{x.f}</p>
            <p className="font-mono text-[11px] text-muted-foreground">{x.v}%</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function AskVisual() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 text-sm">
      <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-primary-foreground">Why do people leave?</div>
      <div className="mt-4 flex gap-2.5">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-raised"><Bot className="size-4" /></span>
        <div className="min-w-0">
          <p className="rounded-2xl rounded-tl-md bg-surface-raised px-3.5 py-2 leading-relaxed">
            Mostly price. Teams of 2–3 feel the plan is built for agencies <span className="font-mono text-xs text-primary">[1]</span>, and slow support pushes them to switch <span className="font-mono text-xs text-primary">[2]</span>.
          </p>
          <div className="mt-2 space-y-1.5">
            {[{ n: 1, t: "I pay for 10 seats and use 3.", u: 214, s: "−0.44" }, { n: 2, t: "Waited 4 days for a reply, cancelled.", u: 97, s: "−0.63" }].map((c) => (
              <div key={c.n} className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5 text-xs">
                <span className="font-mono text-muted-foreground">{c.n}</span>
                <span className="flex-1 truncate">{c.t}</span>
                <span className="inline-flex items-center text-muted-foreground"><ArrowBigUp className="size-3" />{c.u}</span>
                <span className="font-mono text-negative">{c.s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ eyebrow, title, text, points, visual, flip }: { eyebrow: string; title: string; text: string; points: string[]; visual: ReactNode; flip?: boolean }) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className={flip ? "lg:order-2" : ""}>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
        <h3 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h3>
        <p className="mt-4 leading-relaxed text-muted-foreground">{text}</p>
        <ul className="mt-6 space-y-2.5">
          {points.map((p) => (
            <li key={p} className="flex gap-3 text-sm"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />{p}</li>
          ))}
        </ul>
      </div>
      <div className={flip ? "lg:order-1" : ""}>{visual}</div>
    </div>
  );
}

export function FeaturesSection() {
  return (
    <section id="features" className="border-b border-border py-24">
      <div className="mx-auto max-w-6xl space-y-28 px-6">
        <Row
          eyebrow="See the mood"
          title="Know how people feel, and whether it is getting better."
          text="Every run is a point on the chart, so you can re-run an analysis after a launch and see the change the same day."
          points={["A score from −1 to +1 for every comment", "Positive, neutral and negative split", "The most upvoted and the angriest comments, one click away"]}
          visual={<MoodVisual />}
        />
        <Row
          flip
          eyebrow="Know what to fix"
          title="A plan, not a pile of comments."
          text="The report turns hundreds of opinions into a SWOT, a Blue Ocean grid and a short list of features ranked by how much people ask for them."
          points={["Satisfaction per topic: price, support, speed…", "Three feature ideas with a reason for each", "Export to CSV or Excel for your slides"]}
          visual={<FixVisual />}
        />
        <Row
          eyebrow="Ask the comments"
          title="Ask a question, get an answer with sources."
          text="The assistant finds the comments closest in meaning to your question and answers from them only. Each claim links to the comment behind it."
          points={["Search by meaning, not just keywords", "Upvotes and mood shown for every source", "Each analysis keeps its own conversation"]}
          visual={<AskVisual />}
        />
      </div>
    </section>
  );
}
