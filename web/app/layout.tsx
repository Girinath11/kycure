import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LangProvider } from "../components/LangProvider";
import { Header, Footer } from "../components/Header";
import { SW } from "../components/SW";

export const metadata: Metadata = {
  title: "KYCure: find why your government money is stuck",
  description: "Free, private tool that checks Aadhaar, bank passbook, PAN and land records against each other and explains payment errors in Tamil, Hindi and English.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
};
export const viewport: Viewport = { themeColor: "#0e7a5f", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;700;800&family=Noto+Sans+Tamil:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&display=swap" />
      </head>
      <body>
        <LangProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <SW />
        </LangProvider>
      </body>
    </html>
  );
}
