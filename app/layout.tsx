import type { Metadata, Viewport } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import { createRootMetadata } from "@/lib/seo";
import "./globals.css";

const displayFont = Space_Grotesk({
  adjustFontFallback: true,
  fallback: ["Arial Narrow", "Arial", "sans-serif"],
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  preload: true
});

const bodyFont = Manrope({
  adjustFontFallback: true,
  fallback: ["Inter", "Arial", "Helvetica", "sans-serif"],
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
  preload: true
});

export const metadata: Metadata = createRootMetadata();

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#090f60"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${displayFont.variable} ${bodyFont.variable}`}>
        {children}
      </body>
    </html>
  );
}
