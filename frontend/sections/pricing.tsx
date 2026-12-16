"use client";

import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";


const plans = [
  {
    name: "Free",
    price: "$0",
    description: "Try it on your own project.",
    button: "Start free",
    highlighted: false,
    features: [
      "Up to 3 members",
      "5 analyses",
      "SWOT and Blue Ocean reports",
      "Ask the AI about your reports",

    ],
  },
  {
    name: "Premium",
    price: "$29",
    description: "For a small team that ships often.",
    button: "Choose Premium",
    highlighted: true,
    features: [
      "Up to 5 members",
      "10 analyses",
      "Roles: Admin, Analyst, Viewer",
      "CSV and Excel export",

    ],
  },
  {
    name: "Extra",
    price: "$59",
    description: "For a bigger team that tracks many markets.",
    button: "Choose Extra",
    highlighted: false,
    features: [
      "Up to 20 members",
      "20 analyses",
      "Roles: Admin, Analyst, Viewer",
      "CSV and Excel export",
      "API key for your own tools",

    ],
  },
];


export function PricingSection() {
  return (<section id="pricing" className="border-b py-24"> <div className="mx-auto max-w-7xl px-6">
    {/* Heading */} <div className="mx-auto max-w-3xl text-center"> <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
      Pricing </span>


      <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
        Pay for the team, not per report
      </h2>

      <p className="mt-6 text-lg leading-8 text-muted-foreground">
        Start free. Upgrade when more people need to see the reports.
      </p>
    </div>

    {/* Pricing Cards */}
    <div className="mt-16 grid gap-8 lg:grid-cols-3">
      {plans.map((plan) => (
        <div
          key={plan.name}
          className={`relative ${plan.highlighted ? "lg:-my-4" : ""
            }`}
        >
          {plan.highlighted ? (
            <div className="h-full rounded-[28px] bg-gradient-to-b from-primary to-primary/40 p-px">
              <Card className="h-full rounded-[27px] border-0 bg-background">
                <CardContent className="flex h-full flex-col p-8">
                  <div className="mb-6 inline-flex w-fit items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                    Most popular
                  </div>

                  <h3 className="text-2xl font-bold">{plan.name}</h3>

                  <div className="mt-4 flex items-end gap-2">
                    <span className="text-5xl font-bold">
                      {plan.price}
                    </span>

                    {plan.price !== "Custom" && (
                      <span className="pb-2 text-muted-foreground">
                        /month
                      </span>
                    )}
                  </div>

                  <p className="mt-4 text-muted-foreground">
                    {plan.description}
                  </p>

                  <ul className="mt-8 flex-1 space-y-4">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-center gap-3"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                          <Check
                            className="h-3.5 w-3.5"
                            strokeWidth={2.5}
                          />
                        </span>

                        <span className="text-muted-foreground">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                  
                  <Link href={"/register"}>
                  <Button className="mt-10 w-full bg-primary text-primary-foreground hover:bg-primary/90">
                    {plan.button}
                  </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card className="h-full rounded-[27px] border-border/60 bg-card/50 transition-colors duration-300 hover:border-primary/30">
              <CardContent className="flex h-full flex-col p-8">
                <h3 className="text-2xl font-bold">{plan.name}</h3>

                <div className="mt-4 flex items-end gap-2">
                  <span className="text-5xl font-bold">
                    {plan.price}
                  </span>

                  {plan.price !== "Custom" && (
                    <span className="pb-2 text-muted-foreground">
                      /month
                    </span>
                  )}
                </div>

                <p className="mt-4 text-muted-foreground">
                  {plan.description}
                </p>

                <ul className="mt-8 flex-1 space-y-4">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-3"
                    >
                      <Check
                        className="h-4 w-4 shrink-0 text-muted-foreground"
                        strokeWidth={2.5}
                      />

                      <span className="text-muted-foreground">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
                  
                  <Link href={"/register"}>
                <Button variant="outline" className="mt-10 w-full">
                  {plan.button}
                </Button>
                  </Link>
              </CardContent>
            </Card>
          )}
        </div>
      ))}
    </div>
  </div>
  </section>


  );
}
