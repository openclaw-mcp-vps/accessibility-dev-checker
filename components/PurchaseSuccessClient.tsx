"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const PurchaseSuccessClient = () => {
  const params = useSearchParams();
  const initialOrderId = useMemo(
    () => params.get("orderId") ?? params.get("order_id") ?? params.get("id") ?? "",
    [params]
  );

  const [orderId, setOrderId] = useState(initialOrderId);
  const [activating, setActivating] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "pending" | "error">("idle");
  const [message, setMessage] = useState("");

  const activate = async (targetOrderId: string) => {
    if (!targetOrderId.trim()) {
      setStatus("error");
      setMessage("Order id is required to activate your access.");
      return;
    }

    setActivating(true);

    try {
      const response = await fetch("/api/access/activate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ orderId: targetOrderId })
      });

      const payload = (await response.json()) as { granted: boolean; message?: string };
      if (payload.granted) {
        setStatus("success");
        setMessage("Access unlocked. You can now open the dashboard.");
        return;
      }

      setStatus("pending");
      setMessage(payload.message ?? "Payment is pending webhook confirmation. Try again in a minute.");
    } catch {
      setStatus("error");
      setMessage("Could not activate access right now. Please retry.");
    } finally {
      setActivating(false);
    }
  };

  useEffect(() => {
    if (!initialOrderId) return;
    void activate(initialOrderId);
  }, [initialOrderId]);

  return (
    <main className="mx-auto max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <CheckCircle2 className="h-6 w-6 text-emerald-300" />
            Payment received
          </CardTitle>
          <CardDescription>
            We use your Lemon Squeezy order id to issue an access cookie for the analyzer dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="space-y-2 text-sm">
            <span className="text-slate-300">Order ID</span>
            <Input value={orderId} onChange={(event) => setOrderId(event.target.value)} placeholder="123456" />
          </label>

          <Button onClick={() => void activate(orderId)} disabled={activating}>
            {activating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Activate Dashboard Access
          </Button>

          {message ? (
            <p
              className={
                status === "success"
                  ? "text-sm text-emerald-300"
                  : status === "pending"
                    ? "text-sm text-amber-300"
                    : "text-sm text-red-300"
              }
            >
              {message}
            </p>
          ) : null}

          <Button asChild variant="outline">
            <Link href="/dashboard">Open dashboard</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
};
