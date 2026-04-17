"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";

function SuccessContent() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState("Finalizing access...");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function grantAccess() {
      const sid = searchParams?.get("sid") || "";
      const sig = searchParams?.get("sig") || "";

      const response = await fetch("/api/access/grant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sid, sig })
      });

      if (response.ok) {
        setStatus("Access unlocked. You can now run live analyses from the dashboard.");
        setReady(true);
      } else {
        setStatus("We could not verify this purchase yet. If your payment just completed, retry in a few seconds.");
      }
    }

    void grantAccess();
  }, [searchParams]);

  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-3xl font-bold">Purchase confirmation</h1>
      <p className="mt-4 text-[#9da7b3]">{status}</p>
      <div className="mt-6 flex gap-3">
        <Button asChild>
          <Link href="/dashboard">Open dashboard</Link>
        </Button>
        {!ready && (
          <Button variant="outline" onClick={() => window.location.reload()}>
            Retry verification
          </Button>
        )}
      </div>
    </main>
  );
}

export default function PurchaseSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-2xl px-4 py-16">
          <h1 className="text-3xl font-bold">Purchase confirmation</h1>
          <p className="mt-4 text-[#9da7b3]">Finalizing access...</p>
        </main>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
