import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getStorePublicConfig } from "@/config/store";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CatalogClient } from "@/components/catalog/CatalogClient";

export const metadata: Metadata = {
  title: "Каталог",
  description:
    "Каталог техники Apple в forma: iPhone 18 Pro, Mac на M5, iPad, Apple Watch Series 12, AirPods и совместимые аксессуары.",
};

export const dynamic = "force-dynamic";

export default function CatalogPage() {
  const storeConfig = getStorePublicConfig();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader variant="light" />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1440px] px-[3vw] py-20 text-sm text-[#565A64]">
              Загружаем каталог...
            </div>
          }
        >
          <CatalogClient />
        </Suspense>
      </main>
      <SiteFooter
        storeEmail={storeConfig.email}
        storePhone={storeConfig.phone}
        storeAddress={storeConfig.address}
        storeHours={storeConfig.hours}
        orderMode={storeConfig.orderMode}
      />
    </div>
  );
}
