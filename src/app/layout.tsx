import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Suspense } from "react";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { CompareTray } from "@/components/site/compare-tray";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { UtilityBar } from "@/components/site/utility-bar";
import { THEME_SCRIPT } from "@/lib/theme-script";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://pchub.mn"),
  title: {
    default: "PCHUB — Компьютер, тоглоомын хэрэгсэл",
    template: "%s · PCHUB",
  },
  description:
    "Хулгана, гар, чихэвч, бэлэн компьютер. Баталгаатай бараа, Улаанбаатар дотор 24–48 цагт хүргэнэ.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e9edf2" },
    { media: "(prefers-color-scheme: dark)", color: "#1a2029" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="mn"
      data-theme="light"
      suppressHydrationWarning
      className={`${inter.variable} ${jetBrainsMono.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="font-sans">
        <div className="relative isolate flex min-h-dvh flex-col">
          {/* Two soft colour washes behind the glass. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <div className="absolute -top-[340px] -left-[280px] size-[900px] rounded-full bg-[radial-gradient(closest-side,var(--orb-a),transparent)] opacity-70" />
            <div className="absolute top-[240px] -right-[320px] size-[920px] rounded-full bg-[radial-gradient(closest-side,var(--orb-b),transparent)] opacity-70" />
          </div>

          <UtilityBar />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          {/* usePathname needs a boundary on routes with dynamic params. */}
          <Suspense fallback={null}>
            <CompareTray />
          </Suspense>
        </div>
      </body>
    </html>
  );
}
