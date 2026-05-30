import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "NyayaOne AI — Legal Intelligence Platform",
    template: "%s | NyayaOne AI",
  },
  description:
    "India's premier AI-powered Legal Intelligence, eDiscovery, Investigation, and Digital Evidence Management Platform for law firms, government agencies, and enterprises.",
  keywords: [
    "legal AI",
    "eDiscovery",
    "digital evidence",
    "legal research India",
    "cybercrime investigation",
    "compliance management",
    "NyayaOne",
    "AI legal platform",
  ],
  authors: [{ name: "NyayaOne AI" }],
  creator: "NyayaOne AI",
  metadataBase: new URL("https://app.nyayaone.ai"),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://app.nyayaone.ai",
    title: "NyayaOne AI — Legal Intelligence Platform",
    description: "India's premier AI-powered Legal Intelligence Platform",
    siteName: "NyayaOne AI",
  },
  robots: {
    index: false,
    follow: false,
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0f1e",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
