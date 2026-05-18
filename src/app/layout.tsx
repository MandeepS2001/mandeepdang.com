import type { Metadata } from "next";
import { Syne, DM_Sans } from "next/font/google";
import "./globals.css";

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

export const metadata: Metadata = {
  title: "Mandeep Dang — Portfolio",
  description:
    "Graduate IT professional, full-stack developer, ServiceNow & AI enthusiast. India → Trinidad → Australia.",
  openGraph: {
    title: "Mandeep Dang",
    description: "Playful portfolio of a builder on a three-country journey.",
    url: "https://mandeepdang.com",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${syne.variable} ${dmSans.variable}`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
