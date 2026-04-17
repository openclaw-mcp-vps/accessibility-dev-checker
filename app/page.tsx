import Link from "next/link";
import { ArrowRight, Bug, Keyboard, Volume2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const faqs = [
  {
    q: "How is this different from lint rules?",
    a: "Lint rules catch static violations. Accessibility Dev Checker runs runtime DOM analysis, simulates tab order, and predicts spoken announcements so teams catch behavior-level regressions before release."
  },
  {
    q: "Does this work in CI?",
    a: "Yes. The included GitHub Action analyzes generated HTML snapshots and fails builds when keyboard blockers or WCAG violations cross your threshold."
  },
  {
    q: "Can blind developers use this independently?",
    a: "Yes. The dashboard and VS Code extension are designed for keyboard-first use and expose analysis output as structured text suitable for screen readers."
  }
];

export default function HomePage() {
  return (
    <main>
      <header className="border-b border-[#2b3542] bg-[#0d1117]/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <p className="text-sm font-semibold">Accessibility Dev Checker</p>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/pricing">Pricing</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/dashboard">Open Dashboard</Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <Badge className="mb-4">Built for accessibility-critical frontend teams</Badge>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
          Real-time accessibility testing for blind developers
        </h1>
        <p className="mt-6 max-w-3xl text-lg text-[#9da7b3]">
          Catch inaccessible patterns while code is still fresh. Accessibility Dev Checker simulates what screen readers announce, maps keyboard navigation gaps, and flags ARIA misuse directly in your workflow.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/pricing">
              Start for $12/month <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/dashboard">Preview Analyzer</Link>
          </Button>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-16 md:grid-cols-3">
        <Card>
          <CardHeader>
            <Volume2 className="h-5 w-5 text-[#79c0ff]" />
            <CardTitle className="mt-2">Screen Reader Simulation</CardTitle>
            <CardDescription>Preview exact announcement order for focusable elements in every UI state.</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <Keyboard className="h-5 w-5 text-[#79c0ff]" />
            <CardTitle className="mt-2">Keyboard Flow Validation</CardTitle>
            <CardDescription>Detect tab traps, missing names, and unreachable controls before QA finds them.</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <Bug className="h-5 w-5 text-[#79c0ff]" />
            <CardTitle className="mt-2">CI/CD Gate</CardTitle>
            <CardDescription>Block pull requests when accessibility quality drops below your team’s threshold.</CardDescription>
          </CardHeader>
        </Card>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-3xl font-semibold">The problem</h2>
        <p className="mt-4 max-w-4xl text-[#9da7b3]">
          Accessibility audits usually happen after features are merged. Blind developers cannot quickly verify how assistive tech will interpret new interfaces, and sighted teams often ship regressions they cannot perceive. Litigation risk and emergency remediation follow.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-3xl font-semibold">The solution</h2>
        <p className="mt-4 max-w-4xl text-[#9da7b3]">
          Accessibility Dev Checker runs automated checks while coding, streams results through IDE integrations, and exposes screen-reader-first feedback that turns accessibility into a daily engineering habit instead of an end-of-cycle scramble.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <Card>
          <CardHeader>
            <CardTitle>Simple pricing</CardTitle>
            <CardDescription>$12/month per developer. Unlimited local scans. CI checks included.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/pricing">Choose plan</Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-3xl font-semibold">FAQ</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {faqs.map((faq) => (
            <Card key={faq.q}>
              <CardHeader>
                <CardTitle className="text-base">{faq.q}</CardTitle>
                <CardDescription>{faq.a}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
