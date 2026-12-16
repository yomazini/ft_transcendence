import { Eye, LineChart, ShieldCheck } from "lucide-react";

const ROLES = [
  { icon: ShieldCheck, name: "Admin", text: "Invites people, manages billing and can delete analyses." },
  { icon: LineChart, name: "Analyst", text: "Starts, renames and re-runs analyses." },
  { icon: Eye, name: "Viewer", text: "Reads reports and asks the assistant." },
];

export function TeamsSection() {
  return (
    <section className="border-b border-border py-24">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">For teams</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">One workspace for everyone who decides what to build.</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Invite your team by email, give each person the right role, and see every sign-in and change in the activity log.
            Two-factor sign-in and recovery codes come built in.
          </p>
        </div>
        <ul className="grid gap-3">
          {ROLES.map((r) => (
            <li key={r.name} className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-raised">
                <r.icon className="size-5" />
              </span>
              <div>
                <p className="font-semibold">{r.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{r.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
