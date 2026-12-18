import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getStorePublicConfig } from "@/config/store";
import { findOrderByToken } from "@/lib/storage";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PurchaseFinaleClient } from "@/components/order/PurchaseFinaleClient";

export const metadata: Metadata = {
  title: "Подтверждение заказа",
};

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { orderNumber } = await params;
  const { token } = await searchParams;
  const storeConfig = getStorePublicConfig();

  const order =
    orderNumber && token ? findOrderByToken(orderNumber, token) : null;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader variant="light" />
      <main className="flex-1">
        {order ? (
          <PurchaseFinaleClient order={order} storeConfig={storeConfig} />
        ) : (
          <div className="mx-auto max-w-xl px-[3vw] py-24 text-center">
            <h1 className="text-2xl font-bold text-[#111215]">
              Заказ недоступен по этой ссылке
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#565A64]">
              Для защиты данных покупателя просмотр заказа открывается только по
              персональной ссылке подтверждения с токеном.
            </p>
            <div className="mt-7 flex justify-center gap-3">
              <Link
                href="/catalog"
                className="rounded-full bg-[#111215] px-6 py-3 text-xs font-semibold text-white"
              >
                В каталог
              </Link>
              <Link
                href="/contacts"
                className="rounded-full border border-[#DCDFE5] px-6 py-3 text-xs font-semibold text-[#111215]"
              >
                Написать в forma
              </Link>
            </div>
          </div>
        )}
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
