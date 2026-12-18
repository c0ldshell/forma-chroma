import React from "react";
import { getStorePublicConfig } from "@/config/store";
import { ChromaHero } from "@/components/home/ChromaHero";
import { HomeEditorial } from "@/components/home/HomeEditorial";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const storeConfig = getStorePublicConfig();

  return (
    <main className="overflow-x-clip">
      <ChromaHero />
      <HomeEditorial storeConfig={storeConfig} />
      <SiteFooter
        storeEmail={storeConfig.email}
        storePhone={storeConfig.phone}
        storeAddress={storeConfig.address}
        storeHours={storeConfig.hours}
        orderMode={storeConfig.orderMode}
      />
    </main>
  );
}
