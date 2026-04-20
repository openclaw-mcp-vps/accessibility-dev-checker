import { CheckCircle2, LockKeyhole, Zap } from "lucide-react";
import { LemonCheckoutButton } from "@/components/LemonCheckoutButton";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function PricingPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-8">
      <section className="space-y-3 text-center">
        <Badge className="mx-auto">Subscription</Badge>
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold">Unlock the analyzer for $12/month</h1>
        <p className="text-slate-300">
          One plan gives you the dashboard, API access, and IDE workflow for continuous accessibility checks.
        </p>
      </section>

      <Card className="border-cyan-500/30 bg-[#101a2a]">
        <CardHeader>
          <CardTitle className="text-2xl">Pro Accessibility Workflow</CardTitle>
          <CardDescription>
            Built for frontend engineers shipping production interfaces under accessibility requirements.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-end gap-2">
            <span className="text-5xl font-bold text-cyan-300">$12</span>
            <span className="pb-1 text-sm text-slate-400">per month</span>
          </div>

          <ul className="grid gap-2 text-sm text-slate-200 sm:grid-cols-2">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              Live analyzer dashboard
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              Simulated screen reader output
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              Keyboard navigation mapping
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              CI/CD compatible analysis endpoint
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              VS Code extension scaffold
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              Paywall-protected dashboard access
            </li>
          </ul>

          <LemonCheckoutButton />

          <div className="rounded-lg border border-slate-700 bg-[#0d1626] p-3 text-xs text-slate-400">
            <p className="flex items-center gap-2">
              <LockKeyhole className="h-3.5 w-3.5" />
              Access is unlocked by signed cookie after successful checkout.
            </p>
            <p className="mt-2 flex items-center gap-2">
              <Zap className="h-3.5 w-3.5" />
              If webhook delivery is delayed, use the success page to activate with your order id.
            </p>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
