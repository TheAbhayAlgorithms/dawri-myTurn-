import type { Metadata, Viewport } from "next";
import { Poppins, Cairo } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/i18n/context";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Ehleqli (احلقلي) — Live Barbershop Queue",
  description:
    "Skip the waiting room. Join your barbershop's live digital queue from your phone and walk in just in time.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#0B3D2E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" className={`${poppins.variable} ${cairo.variable}`}>
      <body className="min-h-screen bg-[#FAF8F5] text-[#0F1F1A] antialiased">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
