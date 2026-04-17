export function normalizeForSpeech(text: string): string {
  const trimmed = text.replace(/\s+/g, " ").trim();
  if (!trimmed) return "unlabeled element";

  return trimmed
    .replace(/&/g, " and ")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildAnnouncement(label: string, role: string, state?: string): string {
  const spokenLabel = normalizeForSpeech(label);
  return state ? `${spokenLabel}, ${role}, ${state}` : `${spokenLabel}, ${role}`;
}
