import { Suspense } from "react";
import { PurchaseSuccessClient } from "@/components/PurchaseSuccessClient";

export default function PurchaseSuccessPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-xl text-sm text-slate-300">Loading purchase details...</main>}>
      <PurchaseSuccessClient />
    </Suspense>
  );
}
