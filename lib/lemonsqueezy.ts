import { lemonSqueezySetup } from "@lemonsqueezy/lemonsqueezy.js";

export function setupLemonSqueezy(apiKey: string): void {
  if (!apiKey) {
    throw new Error("LemonSqueezy API key is required");
  }

  lemonSqueezySetup({
    apiKey,
    onError: (error: unknown) => {
      console.error("LemonSqueezy error", error);
    }
  });
}
