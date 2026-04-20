"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2, Lock, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";

declare global {
  interface Window {
    LemonSqueezy?: {
      Url: {
        Open: (url: string) => void;
      };
      Setup: (options: { eventHandler: (event: unknown) => void }) => void;
    };
    createLemonSqueezy?: () => void;
  }
}

const parseOrderIdFromEvent = (event: unknown): string | null => {
  if (!event || typeof event !== "object") return null;

  const payload = event as {
    event?: string;
    data?: {
      id?: string;
      order_id?: string;
      attributes?: {
        order_id?: string;
      };
    };
  };

  if (!payload.event?.toLowerCase().includes("success")) {
    return null;
  }

  return payload.data?.order_id ?? payload.data?.attributes?.order_id ?? payload.data?.id ?? null;
};

const loadLemonScript = async (): Promise<void> => {
  if (typeof window === "undefined") return;
  if (window.createLemonSqueezy) return;

  await new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://app.lemonsqueezy.com/js/lemon.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Lemon Squeezy script."));
    document.body.appendChild(script);
  });
};

export const LemonCheckoutButton = () => {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const activateAccess = async (orderId: string): Promise<boolean> => {
    const res = await fetch("/api/access/activate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ orderId })
    });

    if (!res.ok) {
      return false;
    }

    const data = (await res.json()) as { granted: boolean };
    return data.granted;
  };

  const onCheckout = async () => {
    setLoading(true);

    try {
      const createResponse = await fetch("/api/checkout/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        }
      });

      if (!createResponse.ok) {
        throw new Error("Checkout session could not be created. Verify your Lemon Squeezy env variables.");
      }

      const payload = (await createResponse.json()) as { checkoutUrl: string };
      if (!payload.checkoutUrl) {
        throw new Error("Checkout URL was empty.");
      }

      await loadLemonScript();
      window.createLemonSqueezy?.();

      window.LemonSqueezy?.Setup({
        eventHandler: async (event: unknown) => {
          const orderId = parseOrderIdFromEvent(event);
          if (!orderId) return;

          const granted = await activateAccess(orderId);
          if (!granted) {
            toast.error("Payment detected, but access is still pending webhook confirmation.");
            router.push(`/purchase/success?orderId=${encodeURIComponent(orderId)}`);
            return;
          }

          toast.success("Payment confirmed. Dashboard access unlocked.");
          router.push("/dashboard");
        }
      });

      window.LemonSqueezy?.Url.Open(payload.checkoutUrl);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Checkout failed.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button onClick={onCheckout} size="lg" className="w-full" disabled={loading}>
      {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wallet className="mr-2 h-4 w-4" />}
      Start Real-Time Accessibility Checks
      <Lock className="ml-2 h-4 w-4" />
    </Button>
  );
};
