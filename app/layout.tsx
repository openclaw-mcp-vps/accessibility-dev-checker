import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk"
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono"
});

export const metadata: Metadata = {
  metadataBase: new URL("https://accessibility-dev-checker.com"),
  title: {
    default: "Accessibility Dev Checker",
    template: "%s | Accessibility Dev Checker"
  },
  description:
    "Real-time accessibility testing for blind developers. Catch screen reader output issues, keyboard traps, and ARIA violations while you code.",
  keywords: [
    "accessibility testing",
    "screen reader simulator",
    "blind developer tools",
    "ARIA validator",
    "keyboard navigation audit"
  ],
  openGraph: {
    title: "Accessibility Dev Checker",
    description:
      "Ship accessible interfaces faster with real-time screen reader simulation and keyboard path validation.",
    url: "https://accessibility-dev-checker.com",
    siteName: "Accessibility Dev Checker",
    type: "website",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "Accessibility Dev Checker preview"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Accessibility Dev Checker",
    description:
      "Real-time accessibility testing for blind developers and frontend teams.",
    images: ["/og-image.svg"]
  }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html className="dark" lang="en">
      <body
        className={`${spaceGrotesk.variable} ${ibmPlexMono.variable} bg-[#0d1117] text-[#e6edf3] antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
