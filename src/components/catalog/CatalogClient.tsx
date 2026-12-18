"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES, PRODUCTS } from "@/data/registry";
import {
  buildProductUrl,
  getMinProductPrice,
  searchProducts,
} from "@/data/catalog-helpers";
import { getStorePrice } from "@/data/store-pricing";
import type { CategoryId } from "@/data/types";
import { formatRub, formatRubFrom, pluralRu } from "@/lib/format";

type SortMode = "featured" | "price_asc" | "price_desc" | "newest";

export function CatalogClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const categoryParam = (searchParams.get("category") ?? "all") as
    | CategoryId
    | "all";
  const queryParam = searchParams.get("q") ?? "";
  const sortParam = (searchParams.get("sort") ?? "featured") as SortMode;
  const inStockOnly = searchParams.get("inStock") === "1";

  const [previewFinishBySlug, setPreviewFinishBySlug] = useState<
    Record<string, string>
  >({});

  const updateUrlParams = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (!v || v === "all" || v === "featured" || v === "0") {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    }
    const qs = next.toString();
    router.replace(qs ? `/catalog?${qs}` : "/catalog", { scroll: false });
  };

  const filteredProducts = useMemo(() => {
    let list = queryParam.trim() ? searchProducts(queryParam) : [...PRODUCTS];

    if (categoryParam !== "all") {
      list = list.filter((p) => p.category === categoryParam);
    }

    if (inStockOnly) {
      list = list.filter((p) =>
        p.variants.some((v) => {
          const pr = getStorePrice(v.variantId);
          return pr && pr.inStock && pr.stockCount > 0;
        })
      );
    }

    if (sortParam === "price_asc") {
      list.sort((a, b) => getMinProductPrice(a) - getMinProductPrice(b));
    } else if (sortParam === "price_desc") {
      list.sort((a, b) => getMinProductPrice(b) - getMinProductPrice(a));
    } else if (sortParam === "newest") {
      list.sort((a, b) => b.releaseYear - a.releaseYear);
    }

    return list;
  }, [categoryParam, queryParam, sortParam, inStockOnly]);

  const hasActiveFilters =
    categoryParam !== "all" ||
    queryParam.trim().length > 0 ||
    sortParam !== "featured" ||
    inStockOnly;

  const activeCategoryMeta = CATEGORIES.find((c) => c.id === categoryParam);

  return (
    <div className="mx-auto max-w-[1440px] px-[3vw] py-12 lg:py-16">
      {/* Page heading */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#E5E6EA] pb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6E1329]">
            Каталог forma
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.035em] text-[#111215] sm:text-5xl">
            {activeCategoryMeta ? activeCategoryMeta.label : "Все устройства Apple"}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#565A64]">
            {activeCategoryMeta
              ? activeCategoryMeta.shortDescription
              : "Актуальная линейка 2026 года: iPhone 18 Pro, Mac на M5, iPad, Apple Watch Series 12, AirPods и совместимые аксессуары."}
          </p>
        </div>

        <p className="tabular-nums text-sm text-[#565A64]">
          Найдено: {pluralRu(filteredProducts.length, "модель", "модели", "моделей")}
        </p>
      </div>

      {/* Category tabs + search & filters */}
      <div className="mt-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Разделы каталога"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={categoryParam === "all"}
            onClick={() => updateUrlParams({ category: null })}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              categoryParam === "all"
                ? "bg-[#111215] text-white"
                : "bg-[#F3F4F6] text-[#2A2D34] hover:bg-[#E7E9EE]"
            }`}
          >
            Все ({PRODUCTS.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = PRODUCTS.filter((p) => p.category === cat.id).length;
            const active = categoryParam === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => updateUrlParams({ category: cat.id })}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-[#111215] text-white"
                    : "bg-[#F3F4F6] text-[#2A2D34] hover:bg-[#E7E9EE]"
                }`}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="sr-only" htmlFor="catalog-search">
            Поиск по модели и характеристикам
          </label>
          <input
            id="catalog-search"
            type="search"
            value={queryParam}
            onChange={(e) => updateUrlParams({ q: e.target.value })}
            placeholder="Модель, чип, память..."
            className="w-full rounded-full border border-[#DCDFE5] bg-white px-4 py-2 text-sm text-[#111215] outline-none transition focus:border-[#6E1329] sm:w-56"
          />

          <label className="sr-only" htmlFor="catalog-sort">
            Сортировка
          </label>
          <select
            id="catalog-sort"
            value={sortParam}
            onChange={(e) => updateUrlParams({ sort: e.target.value })}
            className="rounded-full border border-[#DCDFE5] bg-white px-4 py-2 text-xs font-semibold text-[#111215]"
          >
            <option value="featured">По порядку витрины</option>
            <option value="price_asc">Сначала дешевле</option>
            <option value="price_desc">Сначала дороже</option>
            <option value="newest">Сначала новинки 2026</option>
          </select>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#DCDFE5] bg-white px-3.5 py-2 text-xs font-medium text-[#2A2D34]">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) =>
                updateUrlParams({ inStock: e.target.checked ? "1" : null })
              }
              className="accent-[#6E1329]"
            />
            В наличии
          </label>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => router.replace("/catalog", { scroll: false })}
              className="text-xs font-semibold text-[#6E1329] underline underline-offset-4"
            >
              Сбросить
            </button>
          )}
        </div>
      </div>

      {/* Product grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-[#E5E6EA] bg-[#FAFAFB] px-8 py-16 text-center">
          <h2 className="text-xl font-bold text-[#111215]">
            По выбранным условиям моделей нет
          </h2>
          <p className="mt-2 text-sm text-[#565A64]">
            Попробуйте убрать часть фильтров или очистить строку поиска.
          </p>
          <button
            type="button"
            onClick={() => router.replace("/catalog", { scroll: false })}
            className="mt-6 rounded-full bg-[#111215] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Показать весь каталог
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const activeFinishId =
              previewFinishBySlug[product.slug] ?? product.defaultFinishId;
            const activeFinish =
              product.finishes.find((f) => f.id === activeFinishId) ??
              product.finishes[0];
            const minPrice = getMinProductPrice(product);
            const hasSinglePrice =
              new Set(
                product.variants
                  .map((v) => getStorePrice(v.variantId)?.priceRub)
                  .filter(Boolean)
              ).size === 1;

            return (
              <article
                key={product.slug}
                data-testid={`catalog-card-${product.slug}`}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E6EA] bg-white transition hover:border-[#C9CCD4]"
              >
                <div>
                  <Link
                    href={buildProductUrl(product.slug, {
                      finishId: activeFinish.id,
                    })}
                    className="block overflow-hidden bg-[#191B20]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.media.studioView(activeFinish.id)}
                      alt={`${product.officialName} — ${activeFinish.name}`}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>

                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6B707C]">
                      <span>{product.generation}</span>
                      <span>{product.releaseYear}</span>
                    </div>

                    <h2 className="mt-2 text-xl font-bold tracking-[-0.02em] text-[#111215]">
                      <Link
                        href={buildProductUrl(product.slug, {
                          finishId: activeFinish.id,
                        })}
                        className="hover:text-[#6E1329]"
                      >
                        {product.officialName}
                      </Link>
                    </h2>

                    <p className="mt-2 text-sm leading-relaxed text-[#565A64]">
                      {product.factualLead}
                    </p>

                    {/* Real color swatches */}
                    {product.finishes.length > 1 && (
                      <div className="mt-4 flex items-center gap-2">
                        {product.finishes.map((f) => {
                          const sel = f.id === activeFinish.id;
                          return (
                            <button
                              key={f.id}
                              type="button"
                              aria-label={`${product.shortName}: цвет ${f.name}`}
                              aria-pressed={sel}
                              onClick={() =>
                                setPreviewFinishBySlug((prev) => ({
                                  ...prev,
                                  [product.slug]: f.id,
                                }))
                              }
                              className={`flex h-6 w-6 items-center justify-center rounded-full border transition ${
                                sel
                                  ? "border-[#111215] scale-110"
                                  : "border-transparent hover:border-[#B8BCC6]"
                              }`}
                            >
                              <span
                                style={{ backgroundColor: f.swatchHex }}
                                className="block h-4 w-4 rounded-full border border-black/15"
                              />
                            </button>
                          );
                        })}
                        <span className="ml-1 text-xs text-[#6B707C]">
                          {activeFinish.name}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#F0F1F4] px-6 py-4">
                  <span className="tabular-nums text-base font-bold text-[#111215]">
                    {hasSinglePrice
                      ? formatRub(minPrice)
                      : formatRubFrom(minPrice)}
                  </span>
                  <Link
                    href={buildProductUrl(product.slug, {
                      finishId: activeFinish.id,
                    })}
                    className="rounded-full bg-[#111215] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#6E1329]"
                  >
                    Выбрать
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
