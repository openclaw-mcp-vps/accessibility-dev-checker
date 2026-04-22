import { redirect } from "next/navigation";

interface AccessCompleteProps {
  searchParams?: Promise<{ session_id?: string | string[] }>;
}

export default async function AccessCompletePage({
  searchParams
}: AccessCompleteProps): Promise<null> {
  const params = (await searchParams) ?? {};
  const rawSessionId = params.session_id;
  const sessionId = Array.isArray(rawSessionId) ? rawSessionId[0] : rawSessionId;

  if (!sessionId) {
    redirect("/pricing?session=missing");
  }

  redirect(`/api/stripe/confirm?session_id=${encodeURIComponent(sessionId)}`);
}
