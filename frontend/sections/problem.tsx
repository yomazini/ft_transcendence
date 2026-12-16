// sections/problem.tsx
import { Card, CardContent } from "@/components/ui/card";
import { Search, Clock, Lightbulb, Sparkles, CheckCircle2 } from "lucide-react";

const problems = [
  {
    icon: Search,
    title: "Too much to read",
    description:
      "One popular thread can have a thousand replies. Reading ten of them by hand takes a whole day.",
  },
  {
    icon: Clock,
    title: "Easy to get wrong",
    description:
      "You remember the loudest comments, not the most common ones. Gut feeling is not a market study.",
  },
  {
    icon: Lightbulb,
    title: "Ideas get lost",
    description:
      "Feature requests and complaints about your competitors sit deep in reply chains where nobody looks.",
  },
];

const capabilities = [
  "Collects every comment and reply, not just the top ones",
  "Scores each comment as positive, neutral or negative",
  "Groups repeated complaints and wishes together",
  "Writes a report you can share with your team in minutes",
];

export function ProblemSection() {
  return (
    <section id="problem" className="relative border-b py-24">
      <div className="mx-auto max-w-7xl px-6">
        {/* Heading */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-sm font-semibold uppercase tracking-widest text-primary">
            The problem
          </span>

          <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
            Your customers are already talking on Reddit
          </h2>

          <p className="mt-6 text-lg leading-8 text-muted-foreground">
            The answers to "what should we build?" are in public threads. The
            hard part is reading all of them.
          </p>
        </div>

        {/* Problem Cards */}
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {problems.map((problem) => {
            const Icon = problem.icon;
            return (
              <Card
                key={problem.title}
                className="group rounded-2xl border-border/60 bg-card/50 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_12px_40px_-12px_rgba(249,115,22,0.15)]"
              >
                <CardContent className="p-8">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary/15">
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </div>

                  <h3 className="mt-6 text-xl font-semibold">
                    {problem.title}
                  </h3>

                  <p className="mt-3 leading-7 text-muted-foreground">
                    {problem.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Solution */}
        <div className="relative mx-auto mt-20 max-w-4xl rounded-[28px] bg-gradient-to-b from-primary/30 via-border to-border p-px">
          <div className="rounded-[27px] bg-background px-8 py-12 sm:px-14">
            <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
              <div className="flex items-center gap-2 rounded-full border bg-muted/60 px-4 py-1.5 text-sm font-medium">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                What RedditLens does
              </div>

              <h3 className="mt-5 text-3xl font-bold tracking-tight">
                It reads, you decide
              </h3>

              <p className="mt-4 leading-7 text-muted-foreground">
                RedditLens does the reading and the counting. You keep the part
                that needs a human: choosing what to do next.
              </p>
            </div>

            <ul className="mx-auto mt-10 grid max-w-2xl gap-4 sm:grid-cols-2">
              {capabilities.map((item) => (
                <li key={item} className="flex items-start gap-3 text-left">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <span className="text-sm leading-6 text-foreground/90">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}