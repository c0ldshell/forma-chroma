"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { StorePublicConfig } from "@/config/store";
import type { CategoryId } from "@/data/types";
import { CATEGORIES, PRODUCTS } from "@/data/registry";
import {
  buildProductUrl,
  getMinProductPrice,
  getProductBySlug,
} from "@/data/catalog-helpers";
import { formatRub, formatRubFrom } from "@/lib/format";
import { ContactNoteForm } from "@/components/contacts/ContactNoteForm";

interface HomeEditorialProps {
  storeConfig: StorePublicConfig;
}

export function HomeEditorial({ storeConfig }: HomeEditorialProps) {
  // Block 1 ("В деталях") is anchored to iPhone 18 Pro Burgundy so content below NEVER jumps on hero autoplay!
  const featuredProduct = getProductBySlug("iphone-18-pro")!;

  // Block 2 ("Сравнить модели")
  const [compareCategory, setCompareCategory] = useState<CategoryId>("iphone");
  const categoryModels = useMemo(
    () => PRODUCTS.filter((p) => p.category === compareCategory),
    [compareCategory]
  );
  const [leftSlug, setLeftSlug] = useState<string>("iphone-18-pro");
  const [rightSlug, setRightSlug] = useState<string>("iphone-18-pro-max");
  const [highlightedMetric, setHighlightedMetric] = useState<
    "display" | "chip" | "weight" | "storageOrBattery" | "keyFeature"
  >("display");

  const leftModel =
    categoryModels.find((m) => m.slug === leftSlug) ?? categoryModels[0];
  const rightModel =
    categoryModels.find((m) => m.slug === rightSlug && m.slug !== leftModel.slug) ??
    categoryModels[1] ??
    categoryModels[0];

  const handleCategoryChange = (cat: CategoryId) => {
    setCompareCategory(cat);
    const list = PRODUCTS.filter((p) => p.category === cat);
    if (list[0]) setLeftSlug(list[0].slug);
    if (list[1]) setRightSlug(list[1].slug);
  };

  // Proportional height scaling for side-by-side silhouettes in unified scale
  const maxDimHeight = Math.max(
    leftModel.dimensionsMm.height,
    rightModel.dimensionsMm.height,
    1
  );
  const leftScale = Math.max(0.62, leftModel.dimensionsMm.height / maxDimHeight);
  const rightScale = Math.max(0.62, rightModel.dimensionsMm.height / maxDimHeight);

  // Block 3 ("Что подойдёт") — curated composition around iPhone 18 Pro Burgundy
  const pairedAccessories = useMemo(
    () =>
      featuredProduct.compatibleAccessorySlugs
        .map((slug) => getProductBySlug(slug))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [featuredProduct]
  );
  const [selectedAccessorySlug, setSelectedAccessorySlug] = useState<string>(
    pairedAccessories[0]?.slug ?? "iphone-18-pro-techwoven-case"
  );
  const activeAccessory =
    pairedAccessories.find((a) => a.slug === selectedAccessorySlug) ??
    pairedAccessories[0];

  const compareRows: {
    key: "display" | "chip" | "weight" | "storageOrBattery" | "keyFeature";
    label: string;
    angleHint: string;
  }[] = [
    { key: "display", label: "Экран и формат", angleHint: "Лицевая плоскость и диагональ" },
    { key: "chip", label: "Чип", angleHint: "Архитектура процессора" },
    { key: "weight", label: "Масса и профиль", angleHint: "Боковой профиль и толщина" },
    { key: "storageOrBattery", label: "Память и автономность", angleHint: "Конфигурация корпуса" },
    { key: "keyFeature", label: "Главное отличие", angleHint: "Макро ключевого узла" },
  ];

  const getCompareImage = (
    model: typeof leftModel,
    metric: typeof highlightedMetric
  ) => {
    if (metric === "weight") return model.media.profileView(model.defaultFinishId);
    if (metric === "display") return model.media.frontView(model.defaultFinishId);
    if (metric === "keyFeature") return model.media.macroImage(model.defaultFinishId);
    return model.media.studioView(model.defaultFinishId);
  };

  return (
    <div className="bg-white text-[#111215]">
      {/* ================================================================= */}
      {/* 1. «В деталях» — Burgundy edge hairline continuation on light page */}
      {/* ================================================================= */}
      <section className="relative border-t-[3px] border-[#6E1329] bg-white">
        <div className="mx-auto max-w-[1440px] px-[3vw] py-20 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl bg-[#25060E]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={featuredProduct.media.macroImage("burgundy")}
                  alt="Крупный план трёх объективов iPhone 18 Pro в цвете Burgundy"
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#6E1329]">
                <span className="h-[2px] w-8 bg-[#6E1329]" aria-hidden="true" />
                <span>В деталях</span>
              </div>
              <h2 className="mt-4 text-3xl font-bold leading-[1.1] tracking-[-0.03em] sm:text-4xl">
                {featuredProduct.detailHighlight.title}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#424650]">
                {featuredProduct.detailHighlight.body}
              </p>

              <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-[#E5E6EA] pt-6">
                <div>
                  <dt className="text-xs text-[#6B707C]">
                    {featuredProduct.detailHighlight.metricLabel}
                  </dt>
                  <dd className="tabular-nums mt-1 text-xl font-semibold text-[#111215]">
                    {featuredProduct.detailHighlight.metricValue}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6B707C]">Корпус iPhone 18 Pro</dt>
                  <dd className="tabular-nums mt-1 text-xl font-semibold text-[#111215]">
                    71,9 × 150,0 × 8,75 мм
                  </dd>
                </div>
              </dl>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  href={buildProductUrl("iphone-18-pro", { finishId: "burgundy" })}
                  className="rounded-full bg-[#111215] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#6E1329]"
                >
                  Открыть iPhone 18 Pro
                </Link>
                <span className="tabular-nums text-sm text-[#565A64]">
                  {formatRubFrom(getMinProductPrice(featuredProduct))}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. «Сравнить модели» — Two devices in unified scale + live table   */}
      {/* ================================================================= */}
      <section className="border-t border-[#E5E6EA] bg-[#F7F7F8]">
        <div className="mx-auto max-w-[1440px] px-[3vw] py-20 lg:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6E1329]">
                Сравнить модели
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
                Размеры, вес и характеристики рядом
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Категория для сравнения"
              className="flex flex-wrap gap-2"
            >
              {CATEGORIES.filter((c) => c.id !== "accessories").map((cat) => {
                const active = cat.id === compareCategory;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                      active
                        ? "bg-[#111215] text-white"
                        : "bg-white text-[#2A2D34] hover:bg-[#ECEEF1]"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Model selectors + unified scale silhouettes */}
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {[
              {
                side: "left",
                model: leftModel,
                onSelect: setLeftSlug,
                scale: leftScale,
              },
              {
                side: "right",
                model: rightModel,
                onSelect: setRightSlug,
                scale: rightScale,
              },
            ].map((slot) => (
              <div
                key={slot.side}
                className="flex flex-col justify-between rounded-2xl border border-[#E5E6EA] bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="sr-only" htmlFor={`compare-${slot.side}`}>
                    Выберите модель для сравнения
                  </label>
                  <select
                    id={`compare-${slot.side}`}
                    value={slot.model.slug}
                    onChange={(e) => slot.onSelect(e.target.value)}
                    className="min-w-0 max-w-full rounded-lg border border-[#DCDFE5] bg-[#FAFAFB] px-3 py-2 text-sm font-semibold text-[#111215]"
                  >
                    {categoryModels.map((m) => (
                      <option key={m.slug} value={m.slug}>
                        {m.officialName}
                      </option>
                    ))}
                  </select>
                  <span className="tabular-nums text-sm font-semibold text-[#111215]">
                    {formatRubFrom(getMinProductPrice(slot.model))}
                  </span>
                </div>

                {/* Unified scale visual frame that adapts angle when a table row is highlighted */}
                <div className="relative my-6 flex h-64 items-center justify-center overflow-hidden rounded-xl bg-[#18191D]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getCompareImage(slot.model, highlightedMetric)}
                    alt={`${slot.model.officialName} — ${highlightedMetric}`}
                    style={{
                      transform: `scale(${slot.scale.toFixed(3)})`,
                    }}
                    className="h-full w-full object-cover transition-transform duration-300"
                  />
                  <span className="tabular-nums absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                    {slot.model.dimensionsMm.height} × {slot.model.dimensionsMm.width} ×{" "}
                    {slot.model.dimensionsMm.depth} мм
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-[#565A64]">
                    {compareRows.find((r) => r.key === highlightedMetric)?.angleHint}
                  </span>
                  <Link
                    href={buildProductUrl(slot.model.slug, {
                      finishId: slot.model.defaultFinishId,
                    })}
                    className="text-sm font-semibold text-[#6E1329] underline-offset-4 hover:underline"
                  >
                    Перейти к модели
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Direct comparison table — numbers always visible, hovering/clicking highlights row & changes angle */}
          <div className="mt-6 overflow-x-auto rounded-2xl border border-[#E5E6EA] bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E6EA] text-xs uppercase tracking-[0.06em] text-[#6B707C]">
                  <th className="px-5 py-3.5 font-semibold">Параметр</th>
                  <th className="px-5 py-3.5 font-semibold">
                    {leftModel.officialName}
                  </th>
                  <th className="px-5 py-3.5 font-semibold">
                    {rightModel.officialName}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEF2]">
                {compareRows.map((row) => {
                  const active = row.key === highlightedMetric;
                  return (
                    <tr
                      key={row.key}
                      onMouseEnter={() => setHighlightedMetric(row.key)}
                      onClick={() => setHighlightedMetric(row.key)}
                      className={`cursor-pointer transition-colors ${
                        active ? "bg-[#FBF3F5]" : "hover:bg-[#FAFAFB]"
                      }`}
                    >
                      <th className="px-5 py-4 font-semibold text-[#111215]">
                        <button
                          type="button"
                          onFocus={() => setHighlightedMetric(row.key)}
                          className="text-left"
                        >
                          {row.label}
                        </button>
                      </th>
                      <td className="tabular-nums px-5 py-4 text-[#2A2D34]">
                        {leftModel.compareMetrics[row.key]}
                      </td>
                      <td className="tabular-nums px-5 py-4 text-[#2A2D34]">
                        {rightModel.compareMetrics[row.key]}
                      </td>
                    </tr>
                  );
                })}
                <tr>
                  <th className="px-5 py-4 font-semibold text-[#111215]">Цена в forma</th>
                  <td className="tabular-nums px-5 py-4 font-semibold text-[#111215]">
                    {formatRubFrom(getMinProductPrice(leftModel))}
                  </td>
                  <td className="tabular-nums px-5 py-4 font-semibold text-[#111215]">
                    {formatRubFrom(getMinProductPrice(rightModel))}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. «Что подойдёт» — Curated object study + verified compatibility  */}
      {/* ================================================================= */}
      <section className="border-t border-[#E5E6EA] bg-white">
        <div className="mx-auto max-w-[1440px] px-[3vw] py-20 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6E1329]">
              Что подойдёт
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
              Проверенные дополнения для iPhone 18 Pro
            </h2>
            <p className="mt-3 text-base text-[#565A64]">
              Выберите предмет ниже, чтобы увидеть причину совместимости и цену.
              В корзину ничего не добавляется автоматически.
            </p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {/* Object composition */}
            <div className="grid grid-cols-2 gap-4 lg:col-span-7">
              <div className="col-span-2 overflow-hidden rounded-2xl bg-[#25060E] sm:col-span-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={featuredProduct.media.studioView("burgundy")}
                  alt="iPhone 18 Pro в цвете Burgundy"
                  loading="lazy"
                  className="aspect-[4/3] h-full w-full object-cover"
                />
              </div>
              {activeAccessory && (
                <div className="col-span-2 overflow-hidden rounded-2xl bg-[#1C1E23] sm:col-span-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeAccessory.media.studioView(
                      activeAccessory.defaultFinishId
                    )}
                    alt={activeAccessory.officialName}
                    loading="lazy"
                    className="aspect-[4/3] h-full w-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* Active compatibility explanation + accessible list */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-5">
              {activeAccessory && (
                <div className="rounded-2xl border border-[#E5E6EA] bg-[#FAFAFB] p-6">
                  <div className="text-xs font-medium text-[#6E1329]">
                    Совместимо с iPhone 18 Pro
                  </div>
                  <h3 className="mt-2 text-xl font-bold tracking-[-0.02em]">
                    {activeAccessory.officialName}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#424650]">
                    {featuredProduct.compatibilityReasons[activeAccessory.slug]}
                  </p>
                  <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#E5E6EA] pt-4">
                    <span className="tabular-nums text-lg font-bold">
                      {activeAccessory.variants.length === 1
                        ? formatRub(getMinProductPrice(activeAccessory))
                        : formatRubFrom(getMinProductPrice(activeAccessory))}
                    </span>
                    <Link
                      href={buildProductUrl(activeAccessory.slug, {
                        finishId: activeAccessory.defaultFinishId,
                      })}
                      className="rounded-full bg-[#111215] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#6E1329]"
                    >
                      Открыть товар
                    </Link>
                  </div>
                </div>
              )}

              <ul
                aria-label="Список совместимых аксессуаров"
                className="divide-y divide-[#E8E9ED] rounded-2xl border border-[#E5E6EA]"
              >
                {pairedAccessories.map((acc) => {
                  const selected = acc.slug === activeAccessory?.slug;
                  return (
                    <li key={acc.slug}>
                      <button
                        type="button"
                        onClick={() => setSelectedAccessorySlug(acc.slug)}
                        aria-pressed={selected}
                        className={`flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition ${
                          selected
                            ? "bg-[#FBF3F5] text-[#111215]"
                            : "bg-white text-[#2A2D34] hover:bg-[#FAFAFB]"
                        }`}
                      >
                        <span className="text-sm font-semibold">
                          {acc.shortName}
                        </span>
                        <span className="tabular-nums text-sm text-[#565A64]">
                          {formatRubFrom(getMinProductPrice(acc))}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. «Как получить заказ» + «Написать в forma»                       */}
      {/* ================================================================= */}
      <section className="border-t border-[#E5E6EA] bg-[#F7F7F8]">
        <div className="mx-auto max-w-[1440px] px-[3vw] py-20 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6E1329]">
                Как получить заказ
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em]">
                Условия получения, возврата и гарантии
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#565A64]">
                Указаны только параметры из текущей конфигурации магазина.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
              {storeConfig.deliveryMethods.map((method) => (
                <div
                  key={method.id}
                  className="border-t border-[#D6D9E0] pt-4"
                >
                  <h3 className="text-base font-semibold text-[#111215]">
                    {method.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4E525C]">
                    {method.description}
                  </p>
                  <p className="tabular-nums mt-2 text-xs font-medium text-[#111215]">
                    {method.priceRub === 0
                      ? "Бесплатно"
                      : `${formatRub(method.priceRub)}${
                          method.freeFromRub
                            ? ` (бесплатно от ${formatRub(method.freeFromRub)})`
                            : ""
                        }`}
                  </p>
                </div>
              ))}

              <div className="border-t border-[#D6D9E0] pt-4">
                <h3 className="text-base font-semibold text-[#111215]">
                  Возврат и гарантия
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4E525C]">
                  {storeConfig.returnSummary}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#565A64]">
                  {storeConfig.warrantySummary}
                </p>
              </div>
            </div>
          </div>

          {/* All six catalog sections quick index */}
          <div className="mt-16 border-t border-[#E0E2E7] pt-10">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6B707C]">
              Шесть разделов каталога
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/catalog?category=${cat.id}`}
                  className="rounded-xl border border-[#E5E6EA] bg-white px-4 py-4 transition hover:border-[#6E1329]"
                >
                  <div className="text-base font-bold text-[#111215]">
                    {cat.label}
                  </div>
                  <div className="mt-1 text-xs text-[#565A64]">
                    {PRODUCTS.filter((p) => p.category === cat.id).length}{" "}
                    модели
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Closing monumental display heading "Написать в forma" + compact Note form */}
          <div className="mt-20 grid items-start gap-10 border-t border-[#E0E2E7] pt-16 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="text-4xl font-extrabold leading-[0.98] tracking-[-0.045em] text-[#111215] sm:text-6xl">
                Написать в forma
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-[#565A64]">
                Задайте вопрос о наличии, комплектации, раскладке клавиатуры или
                совместимости аксессуаров. Письмо уходит напрямую на серверный
                адрес магазина.
              </p>
              <div className="mt-6 space-y-1.5 text-sm">
                <div>
                  Почта:{" "}
                  <a
                    href={`mailto:${storeConfig.email}`}
                    className="font-semibold text-[#6E1329] hover:underline"
                  >
                    {storeConfig.email}
                  </a>
                </div>
                {storeConfig.phone && (
                  <div>
                    Телефон:{" "}
                    <a
                      href={`tel:${storeConfig.phone.replace(/[^\d+]/g, "")}`}
                      className="font-semibold text-[#111215] hover:underline"
                    >
                      {storeConfig.phone}
                    </a>
                  </div>
                )}
                {storeConfig.address && (
                  <div className="text-[#565A64]">{storeConfig.address}</div>
                )}
                {storeConfig.hours && (
                  <div className="text-[#565A64]">{storeConfig.hours}</div>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <ContactNoteForm fallbackEmail={storeConfig.email} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
