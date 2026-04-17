"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

declare global {
  interface Window {
    LemonSqueezy?: {
      Url?: {
        Open?: (url: string) => void;
      };
    };
    createLemonSqueezy?: () => void;
  }
}

export default function PricingPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && typeof window.createLemonSqueezy === "function") {
      window.createLemonSqueezy();
    }
  }, []);

  async function launchCheckout() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/checkout-link", { method: "POST" });
      if (!response.ok) {
        throw new Error("Failed to create checkout session.");
      }

      const payload = (await response.json()) as { url: string };

      if (typeof window !== "undefined") {
        if (typeof window.createLemonSqueezy === "function") {
          window.createLemonSqueezy();
        }

        if (window.LemonSqueezy?.Url?.Open) {
          window.LemonSqueezy.Url.Open(payload.url);
        } else {
          window.location.href = payload.url;
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to launch checkout.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold">Pricing</h1>
      <p className="mt-4 text-[#9da7b3]">One plan for teams that want accessible releases without last-minute audits.</p>
      <p className="mt-2 text-sm text-[#9da7b3]">Checkout opens in an overlay and unlocks your dashboard after payment verification.</p>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Developer Pro</CardTitle>
          <CardDescription>Real-time analyzer, IDE extension, CI gate, and screen reader simulation</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="mb-6 text-4xl font-semibold">
            $12<span className="text-lg text-[#9da7b3]">/month</span>
          </p>
          <ul className="mb-6 list-disc space-y-2 pl-5 text-sm text-[#9da7b3]">
            <li>Unlimited HTML accessibility scans</li>
            <li>Keyboard order and name detection</li>
            <li>GitHub Action CI integration</li>
            <li>VS Code and JetBrains integration templates</li>
          </ul>
          <Button onClick={launchCheckout} disabled={loading}>
            {loading ? "Launching checkout..." : "Checkout with Lemon Squeezy"}
          </Button>
          {error && <p className="mt-3 text-sm text-[#f85149]">{error}</p>}
        </CardContent>
      </Card>

      <p className="mt-8 text-sm text-[#9da7b3]">
        Already paid? Complete unlock at the <Link href="/purchase/success" className="underline">purchase success page</Link>.
      </p>
    </main>
  );
}
