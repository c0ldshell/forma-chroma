import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/context/StoreProvider";
import { QuickCartDrawer } from "@/components/cart/QuickCartDrawer";

export const metadata: Metadata = {
  title: {
    default: "forma — независимый магазин техники Apple",
    template: "%s — forma",
  },
  description:
    "Независимый магазин техники Apple: iPhone 18 Pro, Mac на M5, iPad, Apple Watch Series 12, AirPods и совместимые аксессуары.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className="bg-white text-[#111215] antialiased">
        <StoreProvider>
          {children}
          <QuickCartDrawer />
        </StoreProvider>
      </body>
    </html>
  );
}
