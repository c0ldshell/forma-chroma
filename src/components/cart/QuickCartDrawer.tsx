"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreProvider";
import { resolveVariantById } from "@/data/catalog-helpers";
import { formatRub, pluralRu } from "@/lib/format";

export function QuickCartDrawer() {
  const {
    items,
    totalCount,
    subtotalRub,
    drawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeItem,
    undoRemove,
    lastRemoved,
    toastMessage,
  } = useStore();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, setDrawerOpen]);

  return (
    <>
      {/* Accessible live confirmation toast & undo remove banner */}
      {(toastMessage || lastRemoved) && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex max-w-sm items-center gap-3 rounded-2xl bg-[#111215] px-4 py-3 text-sm text-white shadow-2xl"
        >
          <span>{lastRemoved ? "Позиция удалена из корзины." : toastMessage}</span>
          {lastRemoved && (
            <button
              type="button"
              onClick={undoRemove}
              className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#111215]"
            >
              Вернуть
            </button>
          )}
        </div>
      )}

      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Корзина покупок"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
        >
          {/* Fullscreen on mobile, clean right sheet on desktop */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full flex-col bg-white text-[#111215] shadow-2xl sm:max-w-md"
          >
            <div className="flex items-center justify-between border-b border-[#E8E9ED] px-6 py-5">
              <div>
                <h2 className="text-lg font-bold tracking-[-0.02em]">Корзина</h2>
                <p className="text-xs text-[#565A64]">
                  {totalCount > 0
                    ? pluralRu(totalCount, "позиция", "позиции", "позиций")
                    : "Пока пусто"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-full bg-[#F3F4F6] px-4 py-2 text-xs font-semibold text-[#111215] hover:bg-[#E7E9EE]"
              >
                Закрыть
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {lastRemoved && (
                <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-[#E5E6EA] bg-[#FAFAFB] px-4 py-3 text-xs">
                  <span>Товар убран из корзины.</span>
                  <button
                    type="button"
                    onClick={undoRemove}
                    className="font-semibold text-[#6E1329] underline underline-offset-4"
                  >
                    Отменить удаление
                  </button>
                </div>
              )}

              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <p className="text-base font-semibold text-[#111215]">
                    Корзина пуста
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-[#565A64]">
                    Откройте каталог или витрину, чтобы выбрать цвет и
                    комплектацию.
                  </p>
                  <Link
                    href="/catalog"
                    onClick={() => setDrawerOpen(false)}
                    className="mt-6 rounded-full bg-[#111215] px-6 py-3 text-sm font-semibold text-white"
                  >
                    Перейти в каталог
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-[#ECEEF2]">
                  {items.map((item) => {
                    const resolved = resolveVariantById(item.variantId);
                    if (!resolved) return null;
                    const maxQty = Math.min(
                      resolved.pricing.stockCount,
                      resolved.pricing.maxPerOrder
                    );
                    const isLastOne = resolved.pricing.stockCount === 1;
                    return (
                      <li key={item.variantId} className="flex gap-4 py-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolved.product.media.studioView(
                            resolved.variant.finishId
                          )}
                          alt={resolved.product.officialName}
                          className="h-20 w-20 shrink-0 rounded-xl bg-[#1C1E23] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/product/${resolved.product.slug}?variant=${resolved.variant.variantId}`}
                            onClick={() => setDrawerOpen(false)}
                            className="block truncate text-sm font-semibold text-[#111215] hover:text-[#6E1329]"
                          >
                            {resolved.product.officialName}
                          </Link>
                          <p className="mt-0.5 text-xs text-[#565A64]">
                            {resolved.variant.summaryRu}
                          </p>
                          {isLastOne && (
                            <p className="mt-1 text-[11px] font-medium text-[#6E1329]">
                              Последний экземпляр в наличии
                            </p>
                          )}

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center rounded-full border border-[#DCDFE5]">
                              <button
                                type="button"
                                aria-label="Уменьшить количество"
                                onClick={() =>
                                  updateQuantity(item.variantId, item.quantity - 1)
                                }
                                className="px-3 py-1 text-sm font-medium hover:bg-[#F3F4F6]"
                              >
                                −
                              </button>
                              <span className="tabular-nums min-w-[24px] text-center text-xs font-semibold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Увеличить количество"
                                disabled={item.quantity >= maxQty}
                                onClick={() =>
                                  updateQuantity(item.variantId, item.quantity + 1)
                                }
                                className="px-3 py-1 text-sm font-medium hover:bg-[#F3F4F6] disabled:opacity-40"
                              >
                                +
                              </button>
                            </div>

                            <div className="text-right">
                              <div className="tabular-nums text-sm font-bold">
                                {formatRub(
                                  resolved.pricing.priceRub * item.quantity
                                )}
                              </div>
                              {item.quantity > 1 && (
                                <div className="tabular-nums text-[11px] text-[#6B707C]">
                                  {formatRub(resolved.pricing.priceRub)} за шт.
                                </div>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.variantId)}
                            className="mt-2 text-xs text-[#6B707C] underline-offset-4 hover:text-[#111215] hover:underline"
                          >
                            Удалить
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#E8E9ED] bg-[#FAFAFB] px-6 py-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-[#565A64]">Промежуточный итог</span>
                  <span className="tabular-nums text-xl font-bold">
                    {formatRub(subtotalRub)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#6B707C]">
                  Деморежим оформления: оплата не списывается.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={() => setDrawerOpen(false)}
                    className="rounded-full border border-[#D4D7DF] bg-white px-4 py-3 text-center text-sm font-semibold text-[#111215] hover:bg-[#F3F4F6]"
                  >
                    В корзину
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setDrawerOpen(false)}
                    className="rounded-full bg-[#111215] px-4 py-3 text-center text-sm font-semibold text-white hover:bg-[#6E1329]"
                  >
                    Оформить
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
