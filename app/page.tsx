import Link from "next/link";
import { ArrowRight, CheckCircle2, Keyboard, ShieldAlert, Volume2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const faqItems = [
  {
    question: "How is this different from a normal axe scan in CI?",
    answer:
      "Axe is part of the engine, but we also map keyboard traversal and simulate what assistive technology announces. That gives developers context about user impact, not just a rule ID."
  },
  {
    question: "Can blind developers use it independently?",
    answer:
      "Yes. The dashboard is keyboard-first, and output is text-first so blind developers can verify exactly what would be announced without a visual audit."
  },
  {
    question: "Does it fit into pull request workflows?",
    answer:
      "The VS Code extension and API endpoints are designed for local scans and CI jobs. Teams can fail builds when critical or serious issues appear."
  },
  {
    question: "What happens after payment?",
    answer:
      "After successful Lemon Squeezy checkout, an access cookie unlocks the analyzer dashboard and API endpoint for your browser session."
  }
];

export default function HomePage() {
  return (
    <main className="space-y-16 pb-8">
      <section className="grid gap-8 rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-[#111d34] via-[#10192d] to-[#0d1525] p-7 sm:p-10 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-6">
          <Badge>Real-time accessibility testing for blind developers</Badge>
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold leading-tight text-slate-100 sm:text-5xl">
            Ship features that sound right in a screen reader before code review.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Accessibility Dev Checker watches your markup as you build, flags high-risk ARIA and keyboard issues, and
            simulates announcement output so your team can catch regressions where they start.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/pricing">
                Start for $12/month
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/dashboard">View the analyzer</Link>
            </Button>
          </div>
          <ul className="grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              Screen reader output simulation
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              Keyboard path mapping
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              ARIA and landmark validation
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              CI-friendly API endpoint
            </li>
          </ul>
        </div>

        <Card className="border-cyan-500/30 bg-[#0d1626]">
          <CardHeader>
            <CardTitle>Why teams buy this</CardTitle>
            <CardDescription>
              Accessibility defects become expensive when they are found in audits, legal review, or customer escalations.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-slate-300">
            <p className="rounded-lg border border-slate-800 bg-[#0a1322] p-3">
              Blind developers can validate their own features without waiting on manual QA.
            </p>
            <p className="rounded-lg border border-slate-800 bg-[#0a1322] p-3">
              Sighted engineers hear what users hear, so inaccessible naming patterns get fixed during development.
            </p>
            <p className="rounded-lg border border-slate-800 bg-[#0a1322] p-3">
              Teams under ADA or WCAG commitments avoid late-cycle surprises and failed audits.
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-6" id="problem">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold">The problem this solves</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Volume2 className="h-5 w-5 text-cyan-300" />
                Screen reader blind spots
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-300">
              Most teams run visual QA, not auditory QA. Missing labels and noisy landmarks slip into production because no
              one hears the interface during development.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Keyboard className="h-5 w-5 text-cyan-300" />
                Keyboard traps ship often
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-300">
              Positive tabindex and focus management bugs break navigation paths, especially in modals and dropdowns. These
              issues are painful to catch late.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <ShieldAlert className="h-5 w-5 text-cyan-300" />
                Compliance pressure
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-300">
              Teams exposed to accessibility lawsuits need consistent, repeatable checks that run before merge, not after a
              legal complaint.
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="space-y-6" id="solution">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold">How the product works</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>1. Analyze in real time</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-300">
              Paste rendered HTML or connect from your IDE extension. The engine runs axe plus custom ARIA and keyboard
              checks in milliseconds.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>2. Hear announcements</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-300">
              Simulated screen reader output shows names, roles, states, and reading order so every developer understands
              user impact instantly.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>3. Fix with confidence</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-300">
              Findings are severity-ranked with concrete remediation guidance. Teams gate pull requests on critical issues and
              keep release quality high.
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="space-y-6" id="pricing">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold">Simple pricing</h2>
        <Card className="border-cyan-500/25">
          <CardHeader>
            <CardTitle className="text-2xl">Pro Plan</CardTitle>
            <CardDescription>For frontend developers and small teams shipping customer-facing UI.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-4xl font-semibold text-cyan-300">
              $12<span className="text-base font-medium text-slate-400">/month</span>
            </p>
            <ul className="grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
              <li>Unlimited dashboard analyses</li>
              <li>CI/CD API access with paywall token</li>
              <li>Screen reader output simulation</li>
              <li>Keyboard path visualization</li>
              <li>ARIA and landmark validation</li>
              <li>VS Code extension integration</li>
            </ul>
            <Button asChild>
              <Link href="/pricing">Unlock the Pro Plan</Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-6" id="faq">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold">FAQ</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {faqItems.map((item) => (
            <Card key={item.question}>
              <CardHeader>
                <CardTitle className="text-lg">{item.question}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-300">{item.answer}</CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
