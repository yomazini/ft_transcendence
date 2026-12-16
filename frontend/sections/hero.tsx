import Link from "next/link";
import { ArrowRight, ArrowBigUp } from "lucide-react";

const TREND = [0.04, 0.02, 0.07, 0.05, 0.11, 0.09, 0.14, 0.12, 0.18];

function ReportPreview() {
  const points = TREND.map((v, i) => `${(i / (TREND.length - 1)) * 300},${64 - v * 260}`).join(" ");
  return (
    <div className="relative" aria-hidden="true">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-xs text-muted-foreground">r/freelance · 1,119 comments</p>
            <p className="mt-1 text-sm font-semibold">Invoicing tools, Dec 2026</p>
          </div>
          <span className="rounded-full bg-positive/10 px-2 py-0.5 text-[11px] font-medium text-positive">Done</span>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          {[
            { label: "Mood", value: "+0.18", tone: "text-positive" },
            { label: "Positive", value: "47%", tone: "text-foreground" },
            { label: "Negative", value: "22%", tone: "text-negative" },
          ].map((k) => (
            <div key={k.label} className="rounded-xl bg-surface-raised px-3 py-2.5">
              <p className="text-[11px] text-muted-foreground">{k.label}</p>
              <p className={`font-mono text-lg font-medium ${k.tone}`}>{k.value}</p>
            </div>
          ))}
        </div>

        <svg viewBox="0 0 300 70" className="mt-4 h-16 w-full text-chart-2">
          <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
          {[
            { t: "Strength", d: "Fast to send an invoice", c: "bg-positive" },
            { t: "Weakness", d: "Team plan is too expensive", c: "bg-warning" },
            { t: "Opportunity", d: "Mobile app requested 31×", c: "bg-chart-2" },
            { t: "Threat", d: "Users moving to a rival", c: "bg-negative" },
          ].map((s) => (
            <div key={s.t} className="rounded-lg border border-border p-2.5">
              <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground"><span className={`size-1.5 rounded-full ${s.c}`} />{s.t}</p>
              <p className="mt-1 font-medium leading-snug">{s.d}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="-mt-3 ml-8 hidden w-72 rounded-xl border border-border bg-card p-3 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.5)] sm:block">
        <div className="flex gap-2.5">
          <div className="flex w-7 shrink-0 flex-col items-center text-muted-foreground">
            <ArrowBigUp className="size-4" />
            <span className="font-mono text-[11px]">342</span>
          </div>
          <div>
            <p className="text-xs leading-relaxed">“I just want one plan that covers me and my two assistants.”</p>
            <p className="mt-1 font-mono text-[10px] text-negative">−0.41 · pricing</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroSection() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-24 pt-16 sm:pt-24 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">Market research from Reddit</p>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Reddit already knows what your customers{" "}
            <span className="font-serif text-[1.08em] font-normal italic text-primary">want.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-muted-foreground">
            Paste a thread, a subreddit or a keyword. RedditLens reads every comment, scores the mood and
            writes a SWOT you can show your team, with the quotes to back it up.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/register" className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              Analyze your first thread <ArrowRight className="size-4" />
            </Link>
            <Link href="#how-it-works" className="inline-flex h-11 items-center rounded-xl border border-border px-5 text-sm font-medium hover:bg-surface-raised">
              See how it works
            </Link>
          </div>
          <p className="mt-5 text-xs text-muted-foreground">Free plan · No credit card · Sign in with 42 · The preview on the right is an example</p>
        </div>
        <ReportPreview />
      </div>
    </section>
  );
}
