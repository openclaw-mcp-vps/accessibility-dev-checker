import type { Metadata } from "next";
import Script from "next/script";
import "@/app/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://accessibility-dev-checker.com"),
  title: "Accessibility Dev Checker | Real-time accessibility testing for blind developers",
  description:
    "Catch screen reader output regressions, keyboard traps, and ARIA violations while you code with real-time accessibility analysis.",
  openGraph: {
    title: "Accessibility Dev Checker",
    description:
      "Real-time accessibility testing for developers. Simulate real screen reader announcements and keyboard navigation before shipping.",
    type: "website",
    url: "https://accessibility-dev-checker.com"
  },
  alternates: {
    canonical: "/"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0d1117] text-[#e6edf3] antialiased">
        {children}
        <Script src="https://assets.lemonsqueezy.com/lemon.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
