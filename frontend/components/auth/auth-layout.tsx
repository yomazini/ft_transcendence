import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowBigUp } from "lucide-react";
import { Logo } from "@/components/brand/logo";

interface AuthLayoutProps {
  children: ReactNode;
}

const SAMPLE_TREND = [0.02, 0.05, 0.03, 0.09, 0.07, 0.12, 0.1, 0.16, 0.14, 0.18];

function SampleReport() {
  const points = SAMPLE_TREND.map((v, i) => `${(i / (SAMPLE_TREND.length - 1)) * 280},${70 - v * 300}`).join(" ");
  return (
    <div className="w-full max-w-md space-y-3" aria-hidden="true">
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono">r/freelance</span>
          <span className="rounded-full bg-positive/10 px-2 py-0.5 font-mono text-positive">+0.18</span>
        </div>
        <p className="mt-3 font-mono text-3xl font-medium tracking-tight text-foreground">1,119 <span className="text-sm font-normal text-muted-foreground">comments read</span></p>
        <svg viewBox="0 0 280 80" className="mt-4 h-20 w-full text-chart-2">
          <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="mt-3 flex h-2 overflow-hidden rounded-full">
          <div className="w-[22%] bg-negative" />
          <div className="w-[31%] bg-neutral" />
          <div className="w-[47%] bg-positive" />
        </div>
      </div>
      <div className="flex gap-3 rounded-2xl border border-border bg-card p-4">
        <div className="flex w-8 shrink-0 flex-col items-center text-muted-foreground">
          <ArrowBigUp className="size-4" />
          <span className="font-mono text-xs">342</span>
        </div>
        <div>
          <p className="text-sm leading-relaxed text-foreground">“Pricing is confusing for teams. I just want one plan that covers my two assistants.”</p>
          <p className="mt-1 text-[11px] text-muted-foreground">Weakness · Pricing</p>
        </div>
      </div>
    </div>
  );
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        <div className="relative hidden w-[45%] flex-col justify-between overflow-hidden border-r border-border bg-sidebar p-12 lg:flex">
          <Link href="/" className="self-start">
            <Logo className="text-xl" markClassName="h-8 w-8" />
          </Link>

          <div className="flex flex-col gap-10">
            <div className="max-w-md">
              <h2 className="text-3xl font-semibold leading-tight tracking-tight text-foreground">
                Know what Reddit really thinks about your product.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                RedditLens reads whole comment threads, scores the mood, and writes a SWOT and Blue Ocean report you can act on.
              </p>
            </div>
            <SampleReport />
          </div>

          <p className="text-xs text-muted-foreground">Example of a RedditLens report.</p>
        </div>

        <div className="flex min-h-screen w-full items-center justify-center px-6 py-12">
          <div className="flex w-full max-w-md flex-col">
            <Link href="/" className="mb-8 self-center lg:hidden">
              <Logo className="text-xl" markClassName="h-8 w-8" />
            </Link>
            {children}
            <p className="mt-8 text-center text-sm text-muted-foreground">
              © {new Date().getFullYear()} RedditLens
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
