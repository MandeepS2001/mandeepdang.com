import type { Metadata, Viewport } from "next";
import { Syne, DM_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["700", "800"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500", "700"],
});

const siteBase =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://mandeepdang.com";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#fff8f0",
};

export const metadata: Metadata = {
  title: "Mandeep Dang — Portfolio",
  description:
    "Graduate IT professional, full-stack developer, ServiceNow & AI enthusiast. India → Trinidad → Australia.",
  metadataBase: new URL(siteBase),
  alternates: {
    types: {
      "application/rss+xml": `${siteBase}/feed.xml`,
    },
  },
  openGraph: {
    title: "Mandeep Dang",
    description: "Playful portfolio of a builder on a three-country journey.",
    url: siteBase,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${syne.variable} ${dmSans.variable}`}
    >
      <body className="min-h-screen overflow-x-hidden">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
