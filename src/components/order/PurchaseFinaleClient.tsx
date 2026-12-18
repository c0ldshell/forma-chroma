"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import type { OrderRecord } from "@/lib/storage";
import type { StorePublicConfig } from "@/config/store";
import { useStore } from "@/context/StoreProvider";
import { getFinish, getProductBySlug } from "@/data/catalog-helpers";
import { formatRub } from "@/lib/format";

interface PurchaseFinaleClientProps {
  order: OrderRecord;
  storeConfig: StorePublicConfig;
}

const MAIL_STATUS_LABELS: Record<
  OrderRecord["mailStatus"],
  { title: string; tone: "ok" | "warn" | "neutral" }
> = {
  accepted_by_provider: {
    title: "Принято почтовым сервером",
    tone: "ok",
  },
  queued: {
    title: "В очереди отправки",
    tone: "neutral",
  },
  unconfigured: {
    title: "SMTP-транспорт не настроен на сервере",
    tone: "warn",
  },
  blocked_by_allowlist: {
    title: "Ограничено списком тестовых адресов",
    tone: "warn",
  },
  failed: {
    title: "Не удалось отправить письмо (заказ сохранён)",
    tone: "warn",
  },
};

/**
 * Authorial Purchase Finale — Scenario A: «Проявка на предметном столе»
 * Built strictly from real order items (exact finish, variant, quantity, single accessory,
 * or mixed basket). Runs once on fresh order confirmation (~4.2s), skips straight to
 * summary on reload or reduced motion, and offers Replay (never resends mail or creates orders).
 */
export function PurchaseFinaleClient({
  order,
  storeConfig,
}: PurchaseFinaleClientProps) {
  const { reducedMotion } = useStore();

  // Derive studio desk lighting palette from the primary ordered item's real finish!
  const leadItem = order.items[0];
  const leadProduct = leadItem ? getProductBySlug(leadItem.productSlug) : undefined;
  const leadFinish = leadProduct
    ? getFinish(leadProduct, leadItem.finishId)
    : undefined;
  const palette = leadFinish?.palette ?? {
    bgDeep: "#25060E",
    bgMid: "#5D1023",
    bgGlow: "#8F1E39",
    rimHighlight: "#E9A2B3",
    fgText: "#FAFAFA",
    fgMuted: "rgba(250,245,246,0.78)",
    editorialAccent: "#6E1329",
  };

  const [finaleState, setFinaleState] = useState<"playing" | "settled">("settled");
  const [playNonce, setPlayNonce] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  // Trigger finale ONCE right after checkout; reloads open directly on settled summary
  useEffect(() => {
    const flagKey = `forma_finale_play_${order.orderNumber}`;
    let shouldPlayOnce = false;
    try {
      if (sessionStorage.getItem(flagKey) === "1") {
        sessionStorage.removeItem(flagKey);
        shouldPlayOnce = true;
      }
    } catch {
      // ignore
    }

    if (shouldPlayOnce && !reducedMotion) {
      setFinaleState("playing");
      setPlayNonce((n) => n + 1);
    } else {
      setFinaleState("settled");
    }
  }, [order.orderNumber, reducedMotion]);

  // Run GSAP tactile studio desk choreography (~4.2 seconds)
  useEffect(() => {
    if (finaleState !== "playing" || reducedMotion) return;
    const container = stageRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      const slit = container.querySelector("[data-finale-slit]");
      const cards = container.querySelectorAll("[data-finale-item]");
      const sheen = container.querySelector("[data-finale-sheen]");
      const caption = container.querySelector("[data-finale-caption]");

      const tl = gsap.timeline({
        onComplete: () => {
          setFinaleState("settled");
        },
      });

      tl.fromTo(
        slit,
        { scaleX: 0.04, opacity: 0 },
        { scaleX: 1, opacity: 1, duration: 0.85, ease: "power3.out" }
      )
        .fromTo(
          cards,
          {
            y: 52,
            opacity: 0,
            scale: 0.94,
          },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1.15,
            stagger: 0.22,
            ease: "power4.out",
          },
          "-=0.35"
        )
        .fromTo(
          sheen,
          { xPercent: -120, opacity: 0 },
          { xPercent: 140, opacity: 0.6, duration: 1.1, ease: "power2.inOut" },
          "-=0.45"
        )
        .fromTo(
          caption,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, ease: "power2.out" },
          "-=0.55"
        )
        .to({}, { duration: 0.55 });

      timelineRef.current = tl;
    }, container);

    return () => {
      timelineRef.current?.kill();
      ctx.revert();
    };
  }, [finaleState, playNonce, reducedMotion]);

  const handleSkip = () => {
    timelineRef.current?.progress(1);
    setFinaleState("settled");
  };

  const handleReplay = () => {
    if (reducedMotion) return;
    // Replay ONLY plays the visual scene; NEVER resends email or mutates order
    setFinaleState("playing");
    setPlayNonce((n) => n + 1);
  };

  const mailBadge = MAIL_STATUS_LABELS[order.mailStatus];

  return (
    <div className="bg-white text-[#111215]">
      {/* Authorial Studio Desk Stage (Scenario A: «Проявка на предметном столе») */}
      <section
        ref={stageRef}
        data-testid="purchase-finale-stage"
        data-finale-state={finaleState}
        style={{
          background: `radial-gradient(ellipse 85% 78% at 50% 40%, ${palette.bgGlow} 0%, ${palette.bgMid} 52%, ${palette.bgDeep} 100%)`,
          color: palette.fgText,
        }}
        className="relative overflow-hidden px-[3vw] py-12 sm:py-16"
      >
        {/* Passing optical light sheen */}
        <div
          data-finale-sheen
          aria-hidden="true"
          style={{
            background: `linear-gradient(105deg, transparent 20%, ${palette.rimHighlight}33 50%, transparent 80%)`,
          }}
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 opacity-0"
        />

        <div className="relative z-10 mx-auto max-w-[1200px]">
          {/* Top immediate confirmation metadata (always visible from frame 0) */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/75">
                {order.orderMode === "demo"
                  ? "Демонстрационный заказ подтверждён · деньги не списаны"
                  : "Заказ подтверждён"}
              </p>
              <h1
                data-testid="order-number-heading"
                className="tabular-nums mt-1.5 text-3xl font-extrabold tracking-[-0.03em] sm:text-5xl"
              >
                {order.orderNumber}
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              {finaleState === "playing" && (
                <button
                  type="button"
                  onClick={handleSkip}
                  data-testid="finale-skip-btn"
                  className="rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/25"
                >
                  Пропустить
                </button>
              )}
              {finaleState === "settled" && !reducedMotion && (
                <button
                  type="button"
                  onClick={handleReplay}
                  data-testid="finale-replay-btn"
                  className="rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/25"
                >
                  Повторить анимацию
                </button>
              )}
            </div>
          </div>

          {/* Luminous studio desk horizon slit */}
          <div
            data-finale-slit
            aria-hidden="true"
            style={{
              background: `linear-gradient(90deg, transparent, ${palette.rimHighlight}, transparent)`,
            }}
            className="my-8 h-[1.5px] w-full opacity-75"
          />

          {/* Tactile gallery of the EXACT purchased objects on the studio desk */}
          <div
            className={`grid gap-5 ${
              order.items.length === 1
                ? "mx-auto max-w-xl grid-cols-1"
                : order.items.length === 2
                ? "grid-cols-1 sm:grid-cols-2"
                : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            }`}
          >
            {order.items.map((item) => (
              <div
                key={item.variantId}
                data-finale-item
                className="relative overflow-hidden rounded-2xl border border-white/15 bg-black/25 backdrop-blur-xs"
              >
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.thumbnailPath}
                    alt={`${item.officialName} — ${item.summaryRu}`}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  {/* Soft grounded contact shadow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/55 to-transparent"
                  />
                  {item.quantity > 1 && (
                    <span className="tabular-nums absolute right-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#111215]">
                      × {item.quantity}
                    </span>
                  )}
                </div>
                <div className="flex items-baseline justify-between gap-3 px-4 py-3.5 text-white">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold">
                      {item.officialName}
                    </div>
                    <div className="truncate text-xs text-white/75">
                      {item.summaryRu}
                    </div>
                  </div>
                  <div className="tabular-nums shrink-0 text-sm font-semibold">
                    {formatRub(item.lineTotalRub)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p
            data-finale-caption
            className="mt-6 text-center text-xs text-white/75"
          >
            Собрано по составу заказа {order.orderNumber} ·{" "}
            {order.items.length === 1
              ? leadItem.summaryRu
              : `позиций: ${order.items.length}`}
          </p>
        </div>
      </section>

      {/* Accessible HTML Order Summary Sheet seamlessly continuing beneath the studio desk */}
      <section className="mx-auto max-w-[1200px] px-[3vw] py-12 lg:py-16">
        {order.orderMode === "demo" && (
          <div
            role="note"
            className="mb-8 rounded-2xl border border-[#E6CFD5] bg-[#FBF3F5] px-5 py-4 text-sm text-[#5E1124]"
          >
            <strong>Тестовый заказ (деморежим).</strong> Платёж не проводился и
            деньги не списаны. Номер <strong>{order.orderNumber}</strong>{" "}
            сохранён в локальном хранилище магазина.
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-xl font-bold tracking-[-0.02em]">
              Состав заказа
            </h2>
            <ul className="mt-4 divide-y divide-[#E8E9ED] border-t border-[#E8E9ED]">
              {order.items.map((item) => (
                <li
                  key={item.variantId}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div>
                    <Link
                      href={`/product/${item.productSlug}?variant=${item.variantId}`}
                      className="text-sm font-bold text-[#111215] hover:text-[#6E1329]"
                    >
                      {item.officialName}
                    </Link>
                    <p className="mt-0.5 text-xs text-[#565A64]">
                      {item.summaryRu} · Артикул {item.sku} · {item.quantity} шт.
                    </p>
                  </div>
                  <div className="tabular-nums text-sm font-bold">
                    {formatRub(item.lineTotalRub)}
                  </div>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-[#E5E6EA] pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#565A64]">Подытог</dt>
                <dd className="tabular-nums">{formatRub(order.subtotalRub)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#565A64]">{order.delivery.methodTitle}</dt>
                <dd className="tabular-nums">
                  {order.delivery.priceRub === 0
                    ? "Бесплатно"
                    : formatRub(order.delivery.priceRub)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-[#E5E6EA] pt-3">
                <dt className="text-base font-bold">Итого</dt>
                <dd className="tabular-nums text-2xl font-extrabold">
                  {formatRub(order.totalRub)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-[#E5E6EA] bg-[#FAFAFB] p-6">
              <h2 className="text-sm font-bold uppercase tracking-[0.06em] text-[#6B707C]">
                Получение и контакты
              </h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-[#6B707C]">Получатель</dt>
                  <dd className="mt-0.5 font-medium">
                    {order.customer.name} · {order.customer.phone}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6B707C]">Способ получения</dt>
                  <dd className="mt-0.5 font-medium">
                    {order.delivery.methodTitle}
                  </dd>
                  {order.delivery.address && (
                    <dd className="mt-0.5 text-xs text-[#565A64]">
                      {order.delivery.address}
                    </dd>
                  )}
                </div>
              </dl>
            </div>

            <div
              data-testid="order-mail-status"
              className="rounded-2xl border border-[#E5E6EA] bg-white p-6"
            >
              <h2 className="text-sm font-bold uppercase tracking-[0.06em] text-[#6B707C]">
                Статус письма на {order.customer.email}
              </h2>
              <p
                className={`mt-2 text-sm font-semibold ${
                  mailBadge.tone === "ok"
                    ? "text-[#1C5D36]"
                    : mailBadge.tone === "warn"
                    ? "text-[#6E1329]"
                    : "text-[#111215]"
                }`}
              >
                {mailBadge.title}
              </p>
              {order.mailDetail && (
                <p className="mt-1.5 text-xs leading-relaxed text-[#565A64]">
                  {order.mailDetail}
                </p>
              )}
              {order.mailMessageId && (
                <p className="mt-2 font-mono text-[11px] text-[#6B707C]">
                  Message-ID: {order.mailMessageId}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/catalog"
                className="rounded-full bg-[#111215] px-6 py-3 text-xs font-semibold text-white hover:bg-[#6E1329]"
              >
                Вернуться в каталог
              </Link>
              <Link
                href="/contacts"
                className="rounded-full border border-[#DCDFE5] px-6 py-3 text-xs font-semibold text-[#111215] hover:bg-[#F3F4F6]"
              >
                Написать в forma ({storeConfig.email})
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
