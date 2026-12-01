import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";
import "./app.css";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-figtree",
});

export const metadata: Metadata = {
  title: "MamaFirst — Your First Baby. Your First Guide.",
  description:
    "A maternal and newborn care companion for first-time mothers in Nigeria. Personalised tracking, trusted health guidance, emergency triage and a clear path to healthcare — from pregnancy to baby's first birthday.",
  openGraph: {
    title: "MamaFirst — Your First Baby. Your First Guide.",
    description:
      "Continuous, accessible and safety-focused support for first-time mothers in Nigeria.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFF8F1",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={figtree.variable}>
      <body>{children}</body>
    </html>
  );
}
