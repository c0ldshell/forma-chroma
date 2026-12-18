"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreProvider";
import { resolveVariantById } from "@/data/catalog-helpers";
import { getStorePrice } from "@/data/store-pricing";
import { formatRub, pluralRu } from "@/lib/format";

interface CartPageClientProps {
  orderMode: "demo" | "live";
  demoNoticeShort: string;
}

export function CartPageClient({
  orderMode,
  demoNoticeShort,
}: CartPageClientProps) {
  const {
    items,
    totalCount,
    subtotalRub,
    updateQuantity,
    replaceVariant,
    removeItem,
    undoRemove,
    lastRemoved,
    acknowledgePriceUpdates,
    hydrated,
  } = useStore();

  const priceChanges = items
    .map((item) => {
      const resolved = resolveVariantById(item.variantId);
      if (!resolved) return null;
      if (resolved.pricing.priceRub !== item.addedAtPriceRub) {
        return {
          variantId: item.variantId,
          name: resolved.product.officialName,
          summary: resolved.variant.summaryRu,
          oldPrice: item.addedAtPriceRub,
          newPrice: resolved.pricing.priceRub,
        };
      }
      return null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const hasOutOfStock = items.some((item) => {
    const r = resolveVariantById(item.variantId);
    return !r || !r.pricing.inStock || r.pricing.stockCount <= 0;
  });

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-[1440px] px-[3vw] py-16 text-sm text-[#565A64]">
        Загружаем корзину...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-[3vw] py-12 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E6EA] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6E1329]">
            Корзина
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl">
            {totalCount > 0
              ? `В корзине ${pluralRu(totalCount, "товар", "товара", "товаров")}`
              : "Корзина пуста"}
          </h1>
        </div>
        <Link
          href="/catalog"
          className="text-sm font-semibold text-[#565A64] underline-offset-4 hover:text-[#111215] hover:underline"
        >
          Вернуться в каталог
        </Link>
      </div>

      {lastRemoved && (
        <div
          role="status"
          className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E6EA] bg-[#FAFAFB] px-5 py-3.5 text-sm"
        >
          <span>Позиция удалена из корзины.</span>
          <button
            type="button"
            onClick={undoRemove}
            className="rounded-full bg-[#111215] px-4 py-1.5 text-xs font-semibold text-white"
          >
            Отменить удаление
          </button>
        </div>
      )}

      {priceChanges.length > 0 && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-[#E6C2CB] bg-[#FDF5F7] p-5 text-sm text-[#5E1124]"
        >
          <p className="font-semibold">
            Цена обновилась с момента добавления в корзину:
          </p>
          <ul className="mt-2 space-y-1 text-xs">
            {priceChanges.map((c) => (
              <li key={c.variantId} className="tabular-nums">
                {c.name} ({c.summary}): было {formatRub(c.oldPrice)}, стало{" "}
                <strong>{formatRub(c.newPrice)}</strong>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={acknowledgePriceUpdates}
            className="mt-3 rounded-full bg-[#6E1329] px-4 py-2 text-xs font-semibold text-white"
          >
            Принять обновлённые цены
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-[#E5E6EA] bg-[#FAFAFB] px-8 py-16 text-center">
          <p className="text-lg font-bold text-[#111215]">
            Вы ещё не выбрали устройства
          </p>
          <p className="mt-2 text-sm text-[#565A64]">
            Откройте каталог — выберите модель, отделку и объём памяти.
          </p>
          <Link
            href="/catalog"
            className="mt-6 inline-block rounded-full bg-[#111215] px-7 py-3 text-sm font-semibold text-white hover:bg-[#6E1329]"
          >
            Перейти в каталог
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-12">
          <div className="divide-y divide-[#E8E9ED] border-t border-[#E8E9ED] lg:col-span-8">
            {items.map((item) => {
              const resolved = resolveVariantById(item.variantId);
              if (!resolved) {
                return (
                  <div
                    key={item.variantId}
                    className="flex items-center justify-between py-6 text-sm text-[#6E1329]"
                  >
                    <span>Вариант {item.variantId} больше недоступен.</span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      className="underline"
                    >
                      Удалить
                    </button>
                  </div>
                );
              }

              const { product, variant, pricing } = resolved;
              const maxAllowed = Math.min(pricing.stockCount, pricing.maxPerOrder);
              const availableVariants = product.variants.filter((v) => {
                const pr = getStorePrice(v.variantId);
                return pr && pr.inStock && pr.stockCount > 0;
              });

              return (
                <article
                  key={item.variantId}
                  data-testid={`cart-item-${item.variantId}`}
                  className="grid gap-5 py-6 sm:grid-cols-12"
                >
                  <div className="sm:col-span-3">
                    <Link
                      href={`/product/${product.slug}?variant=${variant.variantId}`}
                      className="block overflow-hidden rounded-xl bg-[#191B20]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.media.studioView(variant.finishId)}
                        alt={`${product.officialName} — ${variant.summaryRu}`}
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </Link>
                  </div>

                  <div className="flex flex-col justify-between sm:col-span-9">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <Link
                          href={`/product/${product.slug}?variant=${variant.variantId}`}
                          className="text-lg font-bold tracking-[-0.02em] text-[#111215] hover:text-[#6E1329]"
                        >
                          {product.officialName}
                        </Link>
                        <p className="mt-1 text-xs text-[#565A64]">
                          {variant.summaryRu} · Артикул {variant.sku}
                        </p>
                        {!pricing.inStock && (
                          <p className="mt-2 text-xs font-semibold text-[#6E1329]">
                            Нет в наличии — выберите другую комплектацию или удалите позицию.
                          </p>
                        )}
                        {pricing.inStock && pricing.stockCount === 1 && (
                          <p className="mt-1 text-xs font-medium text-[#6E1329]">
                            Последний экземпляр в наличии
                          </p>
                        )}
                      </div>

                      <div className="text-right">
                        <div className="tabular-nums text-lg font-bold text-[#111215]">
                          {formatRub(pricing.priceRub * item.quantity)}
                        </div>
                        <div className="tabular-nums text-xs text-[#6B707C]">
                          {formatRub(pricing.priceRub)} за шт.
                        </div>
                      </div>
                    </div>

                    {/* In-place variant switcher */}
                    {availableVariants.length > 1 && (
                      <div className="mt-4">
                        <label
                          htmlFor={`cart-variant-${item.variantId}`}
                          className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B707C]"
                        >
                          Изменить комплектацию на месте
                        </label>
                        <select
                          id={`cart-variant-${item.variantId}`}
                          value={item.variantId}
                          onChange={(e) =>
                            replaceVariant(item.variantId, e.target.value)
                          }
                          className="mt-1.5 w-full max-w-md rounded-lg border border-[#DCDFE5] bg-[#FAFAFB] px-3 py-2 text-xs font-medium text-[#111215]"
                        >
                          {availableVariants.map((v) => {
                            const pr = getStorePrice(v.variantId);
                            return (
                              <option key={v.variantId} value={v.variantId}>
                                {v.summaryRu} — {pr ? formatRub(pr.priceRub) : ""}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    )}

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                      <div className="inline-flex items-center rounded-full border border-[#DCDFE5]">
                        <button
                          type="button"
                          aria-label="Уменьшить количество"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity - 1)
                          }
                          className="px-4 py-1.5 text-sm font-medium hover:bg-[#F3F4F6]"
                        >
                          −
                        </button>
                        <span className="tabular-nums min-w-[32px] text-center text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Увеличить количество"
                          disabled={!pricing.inStock || item.quantity >= maxAllowed}
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity + 1)
                          }
                          className="px-4 py-1.5 text-sm font-medium hover:bg-[#F3F4F6] disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        className="text-xs font-medium text-[#6B707C] underline-offset-4 hover:text-[#111215] hover:underline"
                      >
                        Удалить позицию
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Summary column */}
          <aside className="rounded-2xl border border-[#E5E6EA] bg-[#FAFAFB] p-6 lg:sticky lg:top-24 lg:col-span-4">
            <h2 className="text-lg font-bold tracking-[-0.02em]">Итог</h2>
            <dl className="mt-4 space-y-3 border-b border-[#E5E6EA] pb-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#565A64]">
                  Товары ({pluralRu(totalCount, "шт.", "шт.", "шт.")})
                </dt>
                <dd className="tabular-nums font-semibold">
                  {formatRub(subtotalRub)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#565A64]">Получение</dt>
                <dd className="text-xs text-[#565A64]">Выбор на следующем шаге</dd>
              </div>
            </dl>

            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-base font-bold">К оформлению</span>
              <span
                data-testid="cart-subtotal"
                className="tabular-nums text-2xl font-extrabold"
              >
                {formatRub(subtotalRub)}
              </span>
            </div>

            {orderMode === "demo" && (
              <p className="mt-4 rounded-xl border border-[#E6CFD5] bg-[#FBF3F5] px-3.5 py-2.5 text-xs leading-relaxed text-[#5E1124]">
                {demoNoticeShort}
              </p>
            )}

            <Link
              href="/checkout"
              aria-disabled={hasOutOfStock}
              className={`mt-5 block w-full rounded-full px-6 py-3.5 text-center text-sm font-semibold text-white transition ${
                hasOutOfStock
                  ? "pointer-events-none bg-[#C6C9D2]"
                  : "bg-[#111215] hover:bg-[#6E1329]"
              }`}
            >
              Перейти к оформлению
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
