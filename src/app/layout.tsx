import type { Metadata, Viewport } from "next";
import { Unbounded, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const unbounded = Unbounded({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-display",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Solana Wrapped — Your Year On-Chain",
  description:
    "A Spotify Wrapped-style year in review for your Solana wallet. Paste your address and X handle to uncover your on-chain story.",
};

export const viewport: Viewport = {
  themeColor: "#111113",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${unbounded.variable} ${jakarta.variable} dark`}>
      <body className="bg-[#09090b] text-white antialiased selection:bg-[#b7ff5e]/30 selection:text-white overflow-hidden">
        {children}
      </body>
    </html>
  );
}
