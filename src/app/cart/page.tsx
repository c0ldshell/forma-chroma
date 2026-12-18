import React from "react";
import type { Metadata } from "next";
import { getStorePublicConfig } from "@/config/store";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CartPageClient } from "@/components/cart/CartPageClient";

export const metadata: Metadata = {
  title: "Корзина",
};

export const dynamic = "force-dynamic";

export default function CartPage() {
  const storeConfig = getStorePublicConfig();
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader variant="light" />
      <main className="flex-1">
        <CartPageClient
          orderMode={storeConfig.orderMode}
          demoNoticeShort={storeConfig.demoNoticeShort}
        />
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
