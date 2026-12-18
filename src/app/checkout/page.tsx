import React from "react";
import type { Metadata } from "next";
import { getStorePublicConfig } from "@/config/store";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const metadata: Metadata = {
  title: "Оформление заказа",
};

export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  const storeConfig = getStorePublicConfig();
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader variant="light" />
      <main className="flex-1">
        <CheckoutClient storeConfig={storeConfig} />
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
