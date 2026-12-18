import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorePublicConfig } from "@/config/store";
import { getProductBySlug } from "@/data/catalog-helpers";
import { PRODUCTS } from "@/data/registry";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ProductPageClient } from "@/components/product/ProductPageClient";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    return { title: "Модель не найдена" };
  }
  return {
    title: product.officialName,
    description: product.factualLead,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    notFound();
  }
  const storeConfig = getStorePublicConfig();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader variant="light" />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1440px] px-[3vw] py-20 text-sm text-[#565A64]">
              Открываем страницу товара...
            </div>
          }
        >
          <ProductPageClient productSlug={product.slug} storeConfig={storeConfig} />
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
