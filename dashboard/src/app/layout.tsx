import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter, Newsreader } from "next/font/google";
import "./globals.css";

import { Footer } from "@/components/footer";
import { MobileNav } from "@/components/mobile-nav";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  style: ["normal", "italic"],
});
const plex = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://clinical-trials-patient-outcomes-in.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Clinical Trials & Patient Outcomes Intelligence",
    template: "%s · Clinical Evidence Studio",
  },
  description:
    "A clinical evidence workspace linking ClinicalTrials.gov registry intelligence, endpoint classification, synthetic longitudinal PROMs, missing-data sensitivity and responder prediction. Research use only.",
  keywords: [
    "clinical trials",
    "patient-reported outcomes",
    "PROMs",
    "ePROs",
    "missing data",
    "longitudinal analysis",
    "endpoint classification",
    "clinical data science",
  ],
  authors: [{ name: "Khaled" }],
  openGraph: {
    type: "website",
    url: appUrl,
    title: "Clinical Trials & Patient Outcomes Intelligence",
    description:
      "Registry evidence, endpoint science, longitudinal PROMs and missing-data robustness in one clinical evidence workspace.",
    siteName: "Clinical Evidence Studio",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Clinical Trials & Patient Outcomes Intelligence — every trial is an argument, every outcome is evidence.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clinical Trials & Patient Outcomes Intelligence",
    description: "Registry evidence, endpoint science, longitudinal PROMs and missing-data robustness.",
    images: ["/og.png"],
  },
  icons: {
    icon: "/icon.svg",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f6f3ec",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable} ${plex.variable}`}>
      <body>
        <div className="relative z-10 flex min-h-screen">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar />
            <main className="flex-1 px-4 pb-20 pt-6 sm:px-6 lg:px-10 lg:pb-14">{children}</main>
            <Footer />
          </div>
        </div>
        <MobileNav />
      </body>
    </html>
  );
}
