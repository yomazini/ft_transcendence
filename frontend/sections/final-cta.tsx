import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function FinalCTASection() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col items-start justify-between gap-8 rounded-3xl border border-border bg-card p-10 sm:p-14 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Stop guessing.{" "}
              <span className="font-serif font-normal italic text-primary">Read the room.</span>
            </h2>
            <p className="mt-4 text-muted-foreground">Paste one Reddit link and get your first report in a few minutes. Free, no card needed.</p>
          </div>
          <Link href="/register" className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            Start for free <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
