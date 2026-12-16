"use client";

import AvailablePlans from "@/components/billing/AvailablePlans";
import { PageHeader, PageShell } from "@/components/dashboard/overview/page-header";
import CurrentPlanCard from "@/components/billing/CurrentPlanCard";
import PaymentHistory from "@/components/billing/PaymentHistory";
import { type Billing, getBilling, getPayments, Payment } from "@/lib/api/billing";
import { useEffect, useState } from "react";


export default function BillingPage() {

  const [billingInformation, setBillingInformation] = useState<Billing | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);


  async function loadBilling() {
    try {
      const getbilling = await getBilling();
      // console.log("Updated billing:", getbilling);
      setBillingInformation(getbilling);

      const getpayments = await getPayments();
      // console.log("Updated getpayments:", getpayments);

      setPayments(getpayments);
    } catch (err) {
      console.error("Unable to load billing:", err);
      throw err;
    }
  }

  useEffect(() => {
    void loadBilling();
  }, []);

  if (!billingInformation || !payments) {
    // || !payments
    return (
      <PageShell narrow>
        <PageHeader title="Billing" description="Your plan, team seats and payments." />
        <div className="space-y-4" aria-busy="true">
          <div className="h-64 animate-pulse rounded-2xl bg-surface-raised" />
          <div className="h-24 animate-pulse rounded-2xl bg-surface-raised" />
          <div className="h-24 animate-pulse rounded-2xl bg-surface-raised" />
        </div>
      </PageShell>
    )
  }

  return (
    <PageShell narrow>
      <PageHeader title="Billing" description="Your plan, team seats and payments." />
      <div className="flex flex-col gap-12">
        <CurrentPlanCard billinginfo={billingInformation} onCancelledPlan={loadBilling} />
        <AvailablePlans billinginfo={billingInformation} onPlanChanged={loadBilling} />
        <PaymentHistory payments={payments} />
      </div>
    </PageShell>
  )
}