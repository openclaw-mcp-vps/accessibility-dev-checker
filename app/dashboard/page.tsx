import Link from "next/link";
import { Lock } from "lucide-react";
import { Dashboard } from "@/components/Dashboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAccessFromCookies } from "@/lib/paywall-store";

export default async function DashboardPage() {
  const access = await getAccessFromCookies();

  if (!access.hasAccess) {
    return (
      <main className="mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Lock className="h-5 w-5 text-amber-300" />
              Dashboard locked
            </CardTitle>
            <CardDescription>
              The analyzer is available to paid accounts. Complete checkout to unlock the full feature set.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-slate-300">
            <p>
              Your browser does not have a valid access cookie yet. After payment, return here automatically or activate from
              the success page with your order id.
            </p>
            <Button asChild>
              <Link href="/pricing">Go to pricing</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main>
      <Dashboard orderId={access.orderId} />
    </main>
  );
}
