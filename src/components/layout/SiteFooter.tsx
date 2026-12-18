"use client";

import React from "react";
import Link from "next/link";
import { CATEGORIES } from "@/data/registry";
import { useStore } from "@/context/StoreProvider";

interface SiteFooterProps {
  storeEmail: string;
  storePhone: string | null;
  storeAddress: string | null;
  storeHours: string | null;
  orderMode: "demo" | "live";
}

export function SiteFooter({
  storeEmail,
  storePhone,
  storeAddress,
  storeHours,
  orderMode,
}: SiteFooterProps) {
  const { reducedMotion, setManualReducedMotion } = useStore();

  return (
    <footer className="border-t border-[#E5E6EA] bg-[#FAFAFB] text-[#111215]">
      <div className="mx-auto max-w-[1440px] px-[3vw] py-14">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link
              href="/"
              className="text-2xl font-extrabold tracking-[-0.05em] text-[#111215]"
            >
              forma
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#565A64]">
              Независимый магазин техники Apple. Все спецификации сверены с
              открытыми техническими характеристиками производителя.
            </p>
            {orderMode === "demo" && (
              <p className="mt-3 inline-block rounded-md border border-[#E6CFD5] bg-[#FBF3F5] px-3 py-1.5 text-xs text-[#5E1124]">
                Деморежим оформления: деньги не списываются, данные карт не
                собираются.
              </p>
            )}
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6E737F]">
              Разделы каталога
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-y-2.5 text-sm">
              <li>
                <Link href="/catalog" className="hover:text-[#6E1329]">
                  Все устройства
                </Link>
              </li>
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/catalog?category=${cat.id}`}
                    className="hover:text-[#6E1329]"
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6E737F]">
              Связь и условия
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-[#2A2D34]">
              <li>
                <Link href="/contacts" className="font-medium text-[#6E1329] hover:underline">
                  Контакты и записка в магазин
                </Link>
              </li>
              <li>
                <a href={`mailto:${storeEmail}`} className="hover:underline">
                  {storeEmail}
                </a>
              </li>
              {storePhone && (
                <li>
                  <a href={`tel:${storePhone.replace(/[^\d+]/g, "")}`} className="hover:underline">
                    {storePhone}
                  </a>
                </li>
              )}
              {storeAddress && <li className="text-[#565A64]">{storeAddress}</li>}
              {storeHours && <li className="text-[#565A64]">{storeHours}</li>}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E6EA] pt-6 text-xs text-[#6E737F]">
          <span>forma · независимый магазин · не является официальным магазином Apple</span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setManualReducedMotion(!reducedMotion)}
              className="font-medium text-[#2A2D34] underline underline-offset-4 hover:text-[#6E1329]"
            >
              {reducedMotion
                ? "Уменьшение движения включено"
                : "Уменьшить движение"}
            </button>
            <Link href="/cart" className="hover:text-[#111215]">
              Корзина
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
