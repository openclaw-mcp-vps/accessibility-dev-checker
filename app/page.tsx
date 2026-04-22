import Link from "next/link";
import {
  Ear,
  Keyboard,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  Workflow
} from "lucide-react";
import { ACCESS_COOKIE_NAME, verifyAccessToken } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cookies } from "next/headers";

const faqItems = [
  {
    question: "How is this different from axe in CI?",
    answer:
      "CI checks catch static violations late. Accessibility Dev Checker streams analysis while you code and includes simulated screen reader announcements and keyboard tab paths, so problems are fixed before code review."
  },
  {
    question: "Can blind developers validate interactions independently?",
    answer:
      "Yes. The simulator announces heading hierarchy, control names, landmarks, and tab order from your current DOM snapshot, so blind developers can evaluate interaction quality without waiting for manual QA support."
  },
  {
    question: "Will this fit into existing release gates?",
    answer:
      "Yes. Teams can run API-based checks in CI/CD, then fail builds on critical severity findings or score thresholds."
  },
  {
    question: "How quickly can a team adopt this?",
    answer:
      "Most teams are live in under one hour: set the payment link, configure the webhook endpoint, paste the IDE token, and start running real-time checks."
  }
];

export default async function LandingPage(): Promise<React.ReactElement> {
  const cookieStore = await cookies();
  const hasAccess = Boolean(
    verifyAccessToken(cookieStore.get(ACCESS_COOKIE_NAME)?.value ?? null)
  );

  return (
    <main className="grid-noise">
      <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 md:px-10 md:pt-20">
        <div className="glass-panel animate-float-in rounded-3xl p-8 md:p-12">
          <p className="font-mono-ui text-xs uppercase tracking-[0.2em] text-[#8cb4ff]">
            Accessibility Tools
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight text-[#f0f6fc] md:text-6xl">
            Real-time accessibility testing for <span className="text-gradient">blind developers</span>
          </h1>
          <p className="mt-6 max-w-3xl text-lg text-[#b8c4d6]">
            Catch screen reader regressions, keyboard traps, and ARIA violations while code is
            still open in your editor. Accessibility Dev Checker turns every save into a fast,
            actionable audit.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              className="inline-flex items-center rounded-md bg-[#2f81f7] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1f6fda]"
              href={process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK}
              rel="noreferrer"
              target="_blank"
            >
              Start Pro at $12/mo
            </a>
            <Link href={hasAccess ? "/dashboard" : "/pricing"}>
              <Button size="lg" variant="outline">
                {hasAccess ? "Open Dashboard" : "See Pricing Details"}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-6 pb-20 md:grid-cols-3 md:px-10">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TriangleAlert className="h-5 w-5 text-[#fcd34d]" />
              The Problem
            </CardTitle>
            <CardDescription>
              Accessibility defects ship because teams discover them after feature freeze.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-[#c6d2e2]">
            Blind developers are often blocked from validating their own UI work, and sighted
            engineers can’t hear what assistive tech actually announces. That gap creates risk,
            rework, and legal exposure.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Workflow className="h-5 w-5 text-[#8cb4ff]" />
              The Solution
            </CardTitle>
            <CardDescription>
              IDE + CI pipeline checks with immediate voice-style output simulation.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-[#c6d2e2]">
            Analyze DOM snapshots through WebSocket in real time, enforce regression thresholds in
            CI, and review exact screen reader and keyboard sequences before merging.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <ShieldCheck className="h-5 w-5 text-[#8ddfba]" />
              Why Teams Pay
            </CardTitle>
            <CardDescription>
              Lower audit risk, fewer hotfixes, and faster accessible releases.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-[#c6d2e2]">
            Teams with strict accessibility requirements use the tool as a release gate. It reduces
            production incidents and removes the bottleneck of last-minute manual testing.
          </CardContent>
        </Card>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20 md:px-10">
        <div className="glass-panel rounded-2xl p-8 md:p-10">
          <h2 className="text-2xl font-bold text-[#f0f6fc] md:text-3xl">What You Get</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#2d394c] bg-[#111925] p-4">
              <p className="mb-2 flex items-center gap-2 font-semibold text-[#dbeafe]">
                <Ear className="h-4 w-4 text-[#8cb4ff]" />
                Screen Reader Output Simulation
              </p>
              <p className="text-sm text-[#b8c4d6]">
                Predicts heading announcements, control labels, landmarks, and reading order so the
                team can understand what assistive tech users will hear.
              </p>
            </div>
            <div className="rounded-xl border border-[#2d394c] bg-[#111925] p-4">
              <p className="mb-2 flex items-center gap-2 font-semibold text-[#dbeafe]">
                <Keyboard className="h-4 w-4 text-[#8cb4ff]" />
                Keyboard Path Validation
              </p>
              <p className="text-sm text-[#b8c4d6]">
                Flags missing focusability, broken tab flow, and non-semantic click handlers before
                they become production defects.
              </p>
            </div>
            <div className="rounded-xl border border-[#2d394c] bg-[#111925] p-4">
              <p className="mb-2 flex items-center gap-2 font-semibold text-[#dbeafe]">
                <Sparkles className="h-4 w-4 text-[#8cb4ff]" />
                Actionable ARIA Guidance
              </p>
              <p className="text-sm text-[#b8c4d6]">
                Detects invalid roles and attributes, then explains exactly what to replace and why,
                with selectors for direct remediation.
              </p>
            </div>
            <div className="rounded-xl border border-[#2d394c] bg-[#111925] p-4">
              <p className="mb-2 flex items-center gap-2 font-semibold text-[#dbeafe]">
                <Workflow className="h-4 w-4 text-[#8cb4ff]" />
                IDE + CI Coverage
              </p>
              <p className="text-sm text-[#b8c4d6]">
                The same analysis engine runs in local development and CI/CD, so release criteria
                remain consistent from commit to deploy.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20 md:px-10">
        <div className="grid gap-6 md:grid-cols-[1.3fr_1fr]">
          <Card>
            <CardHeader>
              <CardTitle>Pricing</CardTitle>
              <CardDescription>
                One plan for individual developers and small frontend teams.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-4xl font-bold text-[#f0f6fc]">
                $12<span className="text-lg font-medium text-[#9ba7b4]">/month</span>
              </p>
              <p className="text-sm text-[#b8c4d6]">
                Unlimited analyses, screen reader simulation, keyboard path checks, ARIA validation,
                and VS Code extension access.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  className="inline-flex items-center rounded-md bg-[#2f81f7] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f6fda]"
                  href={process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK}
                  rel="noreferrer"
                  target="_blank"
                >
                  Buy Pro Access
                </a>
                <Link href="/pricing">
                  <Button variant="ghost">Billing Setup Guide</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Trust & Compliance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-[#c6d2e2]">
              <p>Hosted Stripe checkout keeps payment collection out of your app surface.</p>
              <p>Webhook-driven unlock prevents manual account provisioning overhead.</p>
              <p>Cookie-based access keeps paid tooling behind authenticated sessions.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-28 md:px-10">
        <h2 className="text-2xl font-bold text-[#f0f6fc] md:text-3xl">FAQ</h2>
        <div className="mt-6 space-y-4">
          {faqItems.map((item) => (
            <Card key={item.question}>
              <CardHeader>
                <CardTitle className="text-lg">{item.question}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-[#c6d2e2]">{item.answer}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
