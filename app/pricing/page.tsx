import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck, CreditCard, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Pricing"
};

interface PricingPageProps {
  searchParams?: Promise<{ locked?: string; session?: string }>;
}

export default async function PricingPage({
  searchParams
}: PricingPageProps): Promise<React.ReactElement> {
  const params = (await searchParams) ?? {};

  return (
    <main className="mx-auto max-w-4xl px-6 py-16 md:px-10">
      <div className="glass-panel rounded-3xl p-8 md:p-12">
        <p className="font-mono-ui text-xs uppercase tracking-[0.18em] text-[#8cb4ff]">
          Pro Plan
        </p>
        <h1 className="mt-3 text-4xl font-bold text-[#f0f6fc]">$12/month</h1>
        <p className="mt-4 text-lg text-[#b8c4d6]">
          Real-time accessibility testing for production frontend teams. One subscription unlocks
          dashboard analysis, VS Code integration, and CI-ready API access.
        </p>

        {params.locked ? (
          <div className="mt-6 rounded-lg border border-[#7f1d1d] bg-[#341818] px-4 py-3 text-sm text-[#fecaca]">
            Dashboard access requires an active paid session.
          </div>
        ) : null}

        {params.session === "pending" ? (
          <div className="mt-6 rounded-lg border border-[#92400e] bg-[#3f2510] px-4 py-3 text-sm text-[#fde68a]">
            We are still waiting for Stripe webhook confirmation. Wait a few seconds and open your
            success URL again.
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            className="inline-flex items-center rounded-md bg-[#2f81f7] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1f6fda]"
            href={process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK}
            rel="noreferrer"
            target="_blank"
          >
            Buy With Stripe Checkout
          </a>
          <Link href="/">
            <Button variant="outline">Back to Product Overview</Button>
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CircleCheck className="h-4 w-4 text-[#8ddfba]" />
              Real-time Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-[#c6d2e2]">
            WebSocket results stream immediately as markup changes.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-[#8ddfba]" />
              Paywall Enforcement
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-[#c6d2e2]">
            Access token cookie is minted only after verified Stripe payment session.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CreditCard className="h-4 w-4 text-[#8ddfba]" />
              Hosted Billing
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-[#c6d2e2]">
            Stripe payment link opens hosted checkout directly with no embedded flow.
          </CardContent>
        </Card>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Stripe Setup Checklist</CardTitle>
          <CardDescription>
            Configure these values so cookie unlock happens automatically after purchase.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[#c6d2e2]">
          <p>
            1. Set payment link success redirect URL to
            <span className="font-mono-ui text-[#8cb4ff]">
              {" "}/access/complete?session_id={"{CHECKOUT_SESSION_ID}"}
            </span>
            .
          </p>
          <p>
            2. Point Stripe webhook endpoint at
            <span className="font-mono-ui text-[#8cb4ff]"> /api/stripe/webhook</span>.
          </p>
          <p>
            3. Add the webhook signing secret to
            <span className="font-mono-ui text-[#8cb4ff]"> STRIPE_WEBHOOK_SECRET</span>.
          </p>
          <p>
            4. After checkout, returning users are redirected into the paywalled dashboard.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
