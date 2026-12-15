import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SITE_URL } from "@/lib/site-url";

const serif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-instrument",
  weight: "400",
  style: ["normal", "italic"],
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["400", "500"],
});

const description =
  "Mandeep Dang is a full-stack developer and IT professional in Melbourne, working across web apps, ServiceNow and AI — by way of India and Trinidad & Tobago.";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#070b16",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Mandeep Dang — Full-stack developer in Melbourne",
    template: "%s — Mandeep Dang",
  },
  description,
  applicationName: "Mandeep Dang",
  authors: [{ name: "Mandeep Dang", url: SITE_URL }],
  creator: "Mandeep Dang",
  keywords: [
    "Mandeep Dang",
    "full-stack developer",
    "Melbourne developer",
    "ServiceNow",
    "Next.js",
    "React",
    "Monash University",
    "portfolio",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_AU",
    url: "/",
    siteName: "Mandeep Dang",
    title: "Mandeep Dang — Full-stack developer in Melbourne",
    description: "A builder on a journey from India to Trinidad & Tobago to Melbourne. Projects, résumé and a few games.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mandeep Dang — Full-stack developer in Melbourne",
    description: "A builder on a journey from India to Trinidad & Tobago to Melbourne.",
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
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
      className={`dark ${serif.variable} ${sans.variable} ${mono.variable}`}
    >
      <body className="min-h-screen overflow-x-hidden">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
