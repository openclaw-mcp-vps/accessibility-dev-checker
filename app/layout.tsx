import type { Metadata } from "next";
import Link from "next/link";
import { Space_Grotesk, IBM_Plex_Sans } from "next/font/google";
import { AppToaster } from "@/components/AppToaster";
import "@/app/globals.css";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display"
});

const body = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body"
});

export const metadata: Metadata = {
  metadataBase: new URL("https://accessibility-dev-checker.com"),
  title: {
    default: "Accessibility Dev Checker | Real-Time Accessibility Testing",
    template: "%s | Accessibility Dev Checker"
  },
  description:
    "Catch screen reader regressions, keyboard traps, and ARIA violations while you code. Built for teams shipping accessible frontend products.",
  openGraph: {
    title: "Accessibility Dev Checker",
    description:
      "Real-time accessibility testing for blind developers and product teams under compliance pressure.",
    type: "website",
    url: "https://accessibility-dev-checker.com"
  },
  twitter: {
    card: "summary_large_image",
    title: "Accessibility Dev Checker",
    description:
      "Run automated checks with simulated screen reader output before your code lands in production."
  },
  keywords: [
    "accessibility testing",
    "screen reader simulator",
    "keyboard navigation audit",
    "aria validator",
    "wcag"
  ],
  alternates: {
    canonical: "/"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <body className="bg-[#0d1117] font-[family-name:var(--font-body)] text-slate-100 antialiased">
        <div className="relative mx-auto min-h-screen w-full max-w-7xl px-5 pb-16 pt-5 sm:px-8 lg:px-10">
          <header className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
            <Link href="/" className="font-[family-name:var(--font-display)] text-lg font-bold tracking-wide text-cyan-300">
              accessibility-dev-checker
            </Link>
            <nav aria-label="Primary" className="flex items-center gap-4 text-sm text-slate-300">
              <Link className="hover:text-cyan-300" href="/">
                Product
              </Link>
              <Link className="hover:text-cyan-300" href="/pricing">
                Pricing
              </Link>
              <Link className="hover:text-cyan-300" href="/dashboard">
                Dashboard
              </Link>
            </nav>
          </header>
          {children}
        </div>
        <AppToaster />
      </body>
    </html>
  );
}
