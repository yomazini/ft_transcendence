import { type Payment } from "@/lib/api/billing";
import { formatAmount, formatDate } from "@/lib/billing/utils";
import { Download, ExternalLink, Receipt } from "lucide-react";
import { StatusBadge } from "./StatusBadge";

export default function PaymentHistory({ payments }: { payments: Payment[] }) {
  return (
    <section>
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold">Payments</h2>
        {payments.length > 0 && <p className="text-sm text-muted-foreground">{payments.length} invoice{payments.length === 1 ? "" : "s"}</p>}
      </div>

      {payments.length === 0 ? (
        <div className="mt-4 flex items-center gap-4 rounded-2xl border border-dashed border-border p-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-raised text-muted-foreground">
            <Receipt className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-medium">No payments yet</p>
            <p className="text-sm text-muted-foreground">Invoices show up here after your first upgrade.</p>
          </div>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {payments.map((payment) => (
            <li key={payment.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-raised text-muted-foreground">
                <Receipt className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-sm font-medium">{formatAmount(payment.amount_cents, payment.currency)}</p>
                <p className="text-xs text-muted-foreground">{formatDate(payment.created_at)}</p>
              </div>
              <StatusBadge status={payment.status ?? "Unknown"} />
              <div className="flex items-center gap-1">
                {payment.invoice_url && (
                  <a href={payment.invoice_url} target="_blank" rel="noopener noreferrer" aria-label="Open invoice" className="rounded-lg p-2 text-muted-foreground hover:bg-surface-raised hover:text-foreground">
                    <ExternalLink className="size-4" />
                  </a>
                )}
                {payment.invoice_pdf && (
                  <a href={payment.invoice_pdf} target="_blank" rel="noopener noreferrer" aria-label="Download invoice PDF" className="rounded-lg p-2 text-muted-foreground hover:bg-surface-raised hover:text-foreground">
                    <Download className="size-4" />
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
