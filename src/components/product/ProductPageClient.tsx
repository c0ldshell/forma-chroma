"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { StorePublicConfig } from "@/config/store";
import type { ConfigOptionGroup, ProductRecord, ProductVariant } from "@/data/types";
import {
  buildProductUrl,
  getCategoryById,
  getFinish,
  getMinProductPrice,
  getProductBySlug,
  resolveProductVariantFromParams,
} from "@/data/catalog-helpers";
import { getStorePrice } from "@/data/store-pricing";
import { formatRub, formatRubFrom, formatWeightRu } from "@/lib/format";
import { useStore } from "@/context/StoreProvider";
import { FirstToLastRevealStage } from "@/components/motion/FirstToLastRevealStage";
import { ContactNoteForm } from "@/components/contacts/ContactNoteForm";

interface ProductPageClientProps {
  productSlug: string;
  storeConfig: StorePublicConfig;
}

export function ProductPageClient({
  productSlug,
  storeConfig,
}: ProductPageClientProps) {
  const product = getProductBySlug(productSlug)!;
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addItem, setDrawerOpen } = useStore();

  // Resolve initial variant from URL query (?variant=... or ?finish=...)
  const initialVariant = useMemo(
    () =>
      resolveProductVariantFromParams(product, {
        variant: searchParams.get("variant"),
        finish: searchParams.get("finish"),
        chip: searchParams.get("chip"),
        memory: searchParams.get("memory"),
        storage: searchParams.get("storage"),
        caseSize: searchParams.get("caseSize"),
        connectivity: searchParams.get("connectivity"),
        cableLength: searchParams.get("cableLength"),
      }),
    [product, searchParams]
  );

  const [selectedFinishId, setSelectedFinishId] = useState(
    initialVariant.finishId
  );
  const [selection, setSelection] = useState<
    Partial<Record<ConfigOptionGroup["key"], string>>
  >({
    chip: initialVariant.chip,
    memory: initialVariant.memory,
    storage: initialVariant.storage,
    caseSize: initialVariant.caseSize,
    connectivity: initialVariant.connectivity,
    cableLength: initialVariant.cableLength,
  });

  const [finishDirection, setFinishDirection] = useState<1 | -1>(1);
  const [incompatibilityNotice, setIncompatibilityNotice] = useState<{
    message: string;
    suggestedVariant: ProductVariant;
  } | null>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [specsExpanded, setSpecsExpanded] = useState(true);

  const mainBuyRef = useRef<HTMLDivElement | null>(null);

  // Sync sticky compact purchase bar when main CTA scrolls off screen
  useEffect(() => {
    const el = mainBuyRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setShowStickyBar(!entries[0]?.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Match exact variant for current selection
  const activeVariant = useMemo(() => {
    return (
      product.variants.find((v) => {
        if (v.finishId !== selectedFinishId) return false;
        for (const group of product.optionGroups) {
          if (v[group.key] !== selection[group.key]) return false;
        }
        return true;
      }) ?? null
    );
  }, [product, selectedFinishId, selection]);

  const effectiveVariant =
    activeVariant ??
    product.variants.find((v) => v.finishId === selectedFinishId) ??
    product.variants[0];

  const finish = getFinish(product, selectedFinishId);
  const pricing = getStorePrice(effectiveVariant.variantId);
  const categoryMeta = getCategoryById(product.category);

  // Sync URL cleanly whenever a valid variant is selected (direct links + back button)
  useEffect(() => {
    if (!activeVariant) return;
    const currentVariantParam = searchParams.get("variant");
    if (currentVariantParam === activeVariant.variantId) return;
    const nextUrl = buildProductUrl(product.slug, {
      variantId: activeVariant.variantId,
    });
    router.replace(nextUrl, { scroll: false });
  }, [activeVariant, product.slug, router, searchParams]);

  const checkCompatibility = (
    nextFinishId: string,
    nextSelection: Partial<Record<ConfigOptionGroup["key"], string>>
  ) => {
    const exactMatch = product.variants.find((v) => {
      if (v.finishId !== nextFinishId) return false;
      for (const group of product.optionGroups) {
        if (v[group.key] !== nextSelection[group.key]) return false;
      }
      return true;
    });

    if (exactMatch) {
      setIncompatibilityNotice(null);
      return;
    }

    // Explain WHY this combination is unavailable without silently mutating user choices!
    let reason: string | null = null;
    if (product.compatibilityConstraints) {
      for (const rule of product.compatibilityConstraints) {
        const msg = rule.check(nextSelection);
        if (msg) {
          reason = msg;
          break;
        }
      }
    }

    // Check finish-specific constraints (e.g. Watch Natural Titanium only 46mm Cellular)
    if (!reason) {
      const finishVariants = product.variants.filter(
        (v) => v.finishId === nextFinishId
      );
      if (finishVariants.length === 1) {
        reason = `Отделка ${getFinish(product, nextFinishId).name} доступна в конфигурации «${finishVariants[0].summaryRu}».`;
      } else {
        reason =
          "Такое сочетание параметров сейчас недоступно в поставке. Выберите доступную связку ниже.";
      }
    }

    const suggested =
      product.variants.find(
        (v) =>
          v.finishId === nextFinishId &&
          Object.entries(nextSelection).some(
            ([k, val]) => v[k as ConfigOptionGroup["key"]] === val
          )
      ) ??
      product.variants.find((v) => v.finishId === nextFinishId) ??
      product.variants[0];

    setIncompatibilityNotice({
      message: reason,
      suggestedVariant: suggested,
    });
  };

  const handleSelectFinish = (nextFinishId: string) => {
    const curIdx = product.finishes.findIndex((f) => f.id === selectedFinishId);
    const nextIdx = product.finishes.findIndex((f) => f.id === nextFinishId);
    setFinishDirection(nextIdx >= curIdx ? 1 : -1);
    setSelectedFinishId(nextFinishId);
    checkCompatibility(nextFinishId, selection);
  };

  const handleSelectOption = (key: ConfigOptionGroup["key"], value: string) => {
    const nextSel = { ...selection, [key]: value };
    setSelection(nextSel);
    checkCompatibility(selectedFinishId, nextSel);
  };

  const applySuggestedVariant = (v: ProductVariant) => {
    setSelectedFinishId(v.finishId);
    setSelection({
      chip: v.chip,
      memory: v.memory,
      storage: v.storage,
      caseSize: v.caseSize,
      connectivity: v.connectivity,
      cableLength: v.cableLength,
    });
    setIncompatibilityNotice(null);
  };

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!activeVariant || !pricing?.inStock) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const res = addItem(activeVariant.variantId, 1, {
      x: rect.left + rect.width / 2,
      y: rect.top,
      thumbnail: product.media.studioView(activeVariant.finishId),
    });
    if (res.ok) {
      setDrawerOpen(true);
    }
  };

  const compatibleAccessories = useMemo(
    () =>
      product.compatibleAccessorySlugs
        .map((s) => getProductBySlug(s))
        .filter((p): p is ProductRecord => Boolean(p)),
    [product.compatibleAccessorySlugs]
  );

  // Group technical specifications cleanly
  const groupedSpecs = useMemo(() => {
    const map = new Map<string, ProductRecord["specs"]>();
    for (const s of product.specs) {
      const list = map.get(s.group) ?? [];
      list.push(s);
      map.set(s.group, list);
    }
    return Array.from(map.entries());
  }, [product.specs]);

  const canBuy = Boolean(activeVariant && pricing && pricing.inStock);

  return (
    <div className="bg-white text-[#111215]">
      {/* Subtle CHROMA accent bar continuing the product's material color */}
      <div
        style={{ backgroundColor: finish.palette.editorialAccent }}
        className="h-[3px] w-full transition-colors duration-500"
        aria-hidden="true"
      />

      {/* Breadcrumbs — plain text, zero decorative chevrons/arrows */}
      <nav
        aria-label="Навигационная цепочка"
        className="mx-auto max-w-[1440px] px-[3vw] pt-6 text-xs text-[#6B707C]"
      >
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-[#111215]">
              Главная
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/catalog" className="hover:text-[#111215]">
              Каталог
            </Link>
          </li>
          {categoryMeta && (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href={`/catalog?category=${categoryMeta.id}`}
                  className="hover:text-[#111215]"
                >
                  {categoryMeta.label}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden="true">/</li>
          <li className="font-medium text-[#111215]">{product.officialName}</li>
        </ol>
      </nav>

      {/* Main Split: First-to-Last Frame Reveal & Interactive Viewer + Configurator */}
      <section className="mx-auto max-w-[1440px] px-[3vw] pb-16 pt-6 lg:pb-24">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          {/* Left: First-to-Last Frame Video Reveal + Interactive Whip-Pan Viewer */}
          <div className="lg:sticky lg:top-24 lg:col-span-7">
            <FirstToLastRevealStage
              product={product}
              finish={finish}
              finishDirection={finishDirection}
            />
          </div>

          {/* Right: Factual Title, Configurator, Linked Options, Exact Price & Purchase */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6B707C]">
              {product.generation} · {product.releaseYear}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.035em] text-[#111215] sm:text-4xl">
              {product.officialName}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#4E525C]">
              {product.factualLead}
            </p>

            {/* Color selector */}
            <div className="mt-8 border-t border-[#E8E9ED] pt-6">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#565A64]">
                  Цвет
                </span>
                <span className="text-sm font-semibold text-[#111215]">
                  {finish.name} · {finish.nameRu}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#6B707C]">{finish.materialNote}</p>

              <div
                role="radiogroup"
                aria-label="Выбор цвета"
                className="mt-4 flex flex-wrap gap-3"
              >
                {product.finishes.map((f) => {
                  const selected = f.id === selectedFinishId;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={`${f.name} (${f.nameRu})`}
                      data-testid={`pdp-finish-${f.id}`}
                      onClick={() => handleSelectFinish(f.id)}
                      className={`flex items-center gap-2.5 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                        selected
                          ? "border-[#111215] bg-[#111215] text-white"
                          : "border-[#DCDFE5] bg-white text-[#2A2D34] hover:border-[#9DA2AE]"
                      }`}
                    >
                      <span
                        style={{ backgroundColor: f.swatchHex }}
                        className="h-4 w-4 rounded-full border border-white/40"
                      />
                      <span>{f.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Applicable option groups (Chip, Memory, Storage, Case size, Connectivity, Cable) */}
            {product.optionGroups.map((group) => (
              <div
                key={group.key}
                className="mt-6 border-t border-[#E8E9ED] pt-6"
              >
                <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#565A64]">
                  {group.label}
                </span>
                <div
                  role="radiogroup"
                  aria-label={group.label}
                  className="mt-3 grid grid-cols-2 gap-2.5"
                >
                  {group.values.map((val) => {
                    const selected = selection[group.key] === val.id;
                    // Check if any variant exists with current finish + this option
                    const existsForFinish = product.variants.some(
                      (v) =>
                        v.finishId === selectedFinishId &&
                        v[group.key] === val.id
                    );
                    return (
                      <button
                        key={val.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        data-testid={`pdp-opt-${group.key}-${val.id}`}
                        onClick={() => handleSelectOption(group.key, val.id)}
                        className={`rounded-xl border px-4 py-3 text-left transition ${
                          selected
                            ? "border-[#111215] bg-[#111215] text-white"
                            : existsForFinish
                            ? "border-[#DCDFE5] bg-white text-[#111215] hover:border-[#8D929E]"
                            : "border-dashed border-[#DCDFE5] bg-[#FAFAFB] text-[#6B707C]"
                        }`}
                      >
                        <div className="text-sm font-semibold">{val.label}</div>
                        {val.detail && (
                          <div
                            className={`mt-0.5 text-[11px] ${
                              selected ? "text-white/75" : "text-[#6B707C]"
                            }`}
                          >
                            {val.detail}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Explicit incompatibility explanation — never silently resets user choice */}
            {incompatibilityNotice && (
              <div
                role="alert"
                data-testid="incompatibility-notice"
                className="mt-5 rounded-xl border border-[#E6C2CB] bg-[#FDF5F7] p-4 text-xs leading-relaxed text-[#5E1124]"
              >
                <p className="font-semibold">{incompatibilityNotice.message}</p>
                <button
                  type="button"
                  onClick={() =>
                    applySuggestedVariant(incompatibilityNotice.suggestedVariant)
                  }
                  className="mt-3 rounded-full bg-[#6E1329] px-4 py-1.5 text-xs font-semibold text-white"
                >
                  Выбрать доступную связку:{" "}
                  {incompatibilityNotice.suggestedVariant.summaryRu}
                </button>
              </div>
            )}

            {/* Price & Main Purchase Box */}
            <div
              ref={mainBuyRef}
              className="mt-7 rounded-2xl border border-[#E5E6EA] bg-[#FAFAFB] p-6"
            >
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <div
                    data-testid="pdp-price"
                    className="tabular-nums text-3xl font-extrabold tracking-[-0.03em] text-[#111215]"
                  >
                    {activeVariant && pricing
                      ? formatRub(pricing.priceRub)
                      : "Выберите доступную связку"}
                  </div>
                  {activeVariant && (
                    <p className="mt-1 text-xs text-[#565A64]">
                      {activeVariant.summaryRu} · Артикул {activeVariant.sku}
                    </p>
                  )}
                </div>

                {activeVariant && pricing && (
                  <span
                    data-testid="pdp-stock-status"
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      pricing.inStock
                        ? "bg-[#EAF5EE] text-[#1C5D36]"
                        : "bg-[#FCECEF] text-[#7D182F]"
                    }`}
                  >
                    {pricing.inStock
                      ? pricing.stockCount === 1
                        ? "Последний экземпляр"
                        : "В наличии"
                      : "Нет в наличии"}
                  </span>
                )}
              </div>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={handleAddToCart}
                  data-testid="pdp-add-to-cart"
                  style={
                    canBuy
                      ? { backgroundColor: finish.palette.editorialAccent }
                      : undefined
                  }
                  className="flex-1 rounded-full bg-[#111215] px-6 py-3.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[#C6C9D2]"
                >
                  {!activeVariant
                    ? "Сочетание недоступно"
                    : pricing?.inStock
                    ? "Добавить в корзину"
                    : "Нет в наличии"}
                </button>

                <a
                  href="#ask-about-model"
                  className="rounded-full border border-[#D4D7DF] bg-white px-5 py-3.5 text-center text-sm font-semibold text-[#111215] transition hover:bg-[#F3F4F6]"
                >
                  Задать вопрос
                </a>
              </div>

              {storeConfig.orderMode === "demo" && (
                <p className="mt-3 text-[11px] text-[#6B707C]">
                  {storeConfig.demoNoticeShort}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Detail Spread (unique per product) */}
      <section
        style={{ backgroundColor: finish.palette.editorialTint }}
        className="border-t border-[#E5E6EA]"
      >
        <div className="mx-auto max-w-[1440px] px-[3vw] py-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl bg-[#181A1F]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.media.macroImage(finish.id)}
                  alt={`${product.officialName} — ${product.detailHighlight.title}`}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6">
              <p
                style={{ color: finish.palette.editorialAccent }}
                className="text-xs font-semibold uppercase tracking-[0.12em]"
              >
                Ключевая деталь модели
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[#111215]">
                {product.detailHighlight.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#3E424C]">
                {product.detailHighlight.body}
              </p>
              <dl className="mt-7 grid grid-cols-2 gap-6 border-t border-black/10 pt-5">
                <div>
                  <dt className="text-xs text-[#6B707C]">
                    {product.detailHighlight.metricLabel}
                  </dt>
                  <dd className="tabular-nums mt-1 text-lg font-bold text-[#111215]">
                    {product.detailHighlight.metricValue}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6B707C]">Вес и регион</dt>
                  <dd className="tabular-nums mt-1 text-lg font-bold text-[#111215]">
                    {formatWeightRu(product.weightGrams)} · {product.region}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Specifications + In the Box + Delivery */}
      <section className="border-t border-[#E5E6EA] bg-white">
        <div className="mx-auto max-w-[1440px] px-[3vw] py-16 lg:py-20">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-bold tracking-[-0.025em]">
              Проверенные характеристики
            </h2>
            <button
              type="button"
              onClick={() => setSpecsExpanded((s) => !s)}
              aria-expanded={specsExpanded}
              className="rounded-full border border-[#DCDFE5] px-4 py-2 text-xs font-semibold text-[#111215]"
            >
              {specsExpanded ? "Свернуть таблицу" : "Развернуть характеристики"}
            </button>
          </div>

          {specsExpanded && (
            <div className="mt-8 grid gap-8 lg:grid-cols-12">
              <div className="divide-y divide-[#ECEEF2] border-t border-[#E5E6EA] lg:col-span-8">
                {groupedSpecs.map(([groupName, entries]) => (
                  <div
                    key={groupName}
                    className="grid gap-4 py-6 sm:grid-cols-12"
                  >
                    <h3 className="text-sm font-bold text-[#111215] sm:col-span-4">
                      {groupName}
                    </h3>
                    <dl className="space-y-3 sm:col-span-8">
                      {entries.map((entry) => (
                        <div key={entry.label}>
                          <dt className="text-xs text-[#6B707C]">
                            {entry.label}
                          </dt>
                          <dd className="tabular-nums mt-0.5 text-sm text-[#111215]">
                            {entry.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>

              <div className="space-y-6 lg:col-span-4">
                <div className="rounded-2xl border border-[#E5E6EA] bg-[#FAFAFB] p-6">
                  <h3 className="text-sm font-bold text-[#111215]">
                    В коробке
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#424650]">
                    {product.inTheBox.map((item) => (
                      <li key={item}>— {item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-[#E5E6EA] bg-[#FAFAFB] p-6">
                  <h3 className="text-sm font-bold text-[#111215]">
                    Получение и гарантия
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4E525C]">
                    {storeConfig.pickupSummary}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#4E525C]">
                    {storeConfig.warrantySummary}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#4E525C]">
                    {storeConfig.returnSummary}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E5E6EA] p-6">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6B707C]">
                    Источники спецификаций (сверена {product.verifiedAt})
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs">
                    {product.specSources.map((src) => (
                      <li key={src.url}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#6E1329] underline-offset-4 hover:underline"
                        >
                          {src.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Compatible Accessories */}
      {compatibleAccessories.length > 0 && (
        <section className="border-t border-[#E5E6EA] bg-[#F7F7F8]">
          <div className="mx-auto max-w-[1440px] px-[3vw] py-16">
            <h2 className="text-2xl font-bold tracking-[-0.025em]">
              Совместимые дополнения
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {compatibleAccessories.map((acc) => (
                <div
                  key={acc.slug}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E6EA] bg-white"
                >
                  <div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={acc.media.studioView(acc.defaultFinishId)}
                      alt={acc.officialName}
                      loading="lazy"
                      className="aspect-[4/3] w-full bg-[#191B20] object-cover"
                    />
                    <div className="p-5">
                      <h3 className="text-base font-bold text-[#111215]">
                        {acc.officialName}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#565A64]">
                        {product.compatibilityReasons[acc.slug] ??
                          acc.factualLead}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#F0F1F4] px-5 py-4">
                    <span className="tabular-nums text-sm font-bold">
                      {formatRubFrom(getMinProductPrice(acc))}
                    </span>
                    <Link
                      href={buildProductUrl(acc.slug, {
                        finishId: acc.defaultFinishId,
                      })}
                      className="rounded-full bg-[#111215] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6E1329]"
                    >
                      Открыть
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Ask a question about this exact product variant */}
      <section id="ask-about-model" className="border-t border-[#E5E6EA] bg-white">
        <div className="mx-auto max-w-[1440px] px-[3vw] py-16 lg:py-20">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6E1329]">
                Написать о модели
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em]">
                Вопрос по {product.shortName}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#565A64]">
                Выбранная конфигурация уже прикреплена к записке — вы можете
                убрать её одним нажатием, если вопрос общий.
              </p>
            </div>
            <div className="lg:col-span-7">
              <ContactNoteForm
                key={effectiveVariant.variantId}
                fallbackEmail={storeConfig.email}
                initialAttachment={{
                  slug: product.slug,
                  officialName: product.officialName,
                  variantId: effectiveVariant.variantId,
                  summaryRu: effectiveVariant.summaryRu,
                  thumbnailPath: product.media.studioView(
                    effectiveVariant.finishId
                  ),
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Compact sticky purchase bar on long product pages */}
      {showStickyBar && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E5E6EA] bg-white/95 px-[3vw] py-3 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-[#111215]">
                {product.officialName}
              </div>
              <div className="truncate text-xs text-[#565A64]">
                {activeVariant ? activeVariant.summaryRu : "Выберите конфигурацию"}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              {activeVariant && pricing && (
                <span className="tabular-nums hidden text-base font-bold sm:inline">
                  {formatRub(pricing.priceRub)}
                </span>
              )}
              <button
                type="button"
                disabled={!canBuy}
                onClick={handleAddToCart}
                style={
                  canBuy
                    ? { backgroundColor: finish.palette.editorialAccent }
                    : undefined
                }
                className="rounded-full bg-[#111215] px-6 py-2.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:bg-[#C6C9D2]"
              >
                {canBuy ? "Добавить в корзину" : "Недоступно"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
