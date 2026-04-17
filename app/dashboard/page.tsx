import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardClient } from "@/components/dashboard-client";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const hasAccess = cookieStore.get("adc_access")?.value === "granted";

  if (!hasAccess) {
    redirect("/pricing?locked=1");
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Accessibility analyzer dashboard</h1>
      <p className="mt-2 text-[#9da7b3]">
        Paste rendered HTML from your feature branch to simulate screen reader output and identify keyboard + ARIA regressions.
      </p>
      <DashboardClient />
    </main>
  );
}
