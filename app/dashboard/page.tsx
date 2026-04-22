import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LiveDashboard } from "@/components/LiveDashboard";
import {
  ACCESS_COOKIE_NAME,
  createAccessToken,
  verifyAccessToken
} from "@/lib/auth";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Dashboard"
};

export default async function DashboardPage(): Promise<React.ReactElement> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value ?? null;
  const payload = verifyAccessToken(accessToken);

  if (!payload) {
    redirect("/pricing?locked=1");
  }

  const websocketToken = createAccessToken(payload.sub, 60 * 60 * 24);

  return (
    <main className="mx-auto max-w-7xl px-6 py-12 md:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono-ui text-xs uppercase tracking-[0.16em] text-[#8cb4ff]">
            Paid Workspace
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[#f0f6fc] md:text-4xl">
            Accessibility Dev Checker Dashboard
          </h1>
        </div>
        <Link href="/pricing">
          <Button variant="ghost">Billing & Setup</Button>
        </Link>
      </div>
      <LiveDashboard websocketToken={websocketToken} />
    </main>
  );
}
