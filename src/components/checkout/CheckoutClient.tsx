"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { StorePublicConfig } from "@/config/store";
import { useStore } from "@/context/StoreProvider";
import { resolveVariantById } from "@/data/catalog-helpers";
import { formatRub, pluralRu } from "@/lib/format";

interface CheckoutClientProps {
  storeConfig: StorePublicConfig;
}

type CheckoutPhase =
  | "editing"
  | "submitting"
  | "price_changed"
  | "declined"
  | "unknown";

interface PriceChangeDiff {
  variantId: string;
  officialName: string;
  summaryRu: string;
  expectedPriceRub: number;
  currentPriceRub: number;
}

export function CheckoutClient({ storeConfig }: CheckoutClientProps) {
  const router = useRouter();
  const {
    items,
    totalCount,
    subtotalRub,
    clearPurchasedVariants,
    acknowledgePriceUpdates,
    hydrated,
  } = useStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [deliveryMethodId, setDeliveryMethodId] = useState<
    "pickup" | "courier_city" | "courier_ru"
  >("pickup");
  const [address, setAddress] = useState("");
  const [comment, setComment] = useState("");

  const [phase, setPhase] = useState<CheckoutPhase>("editing");
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [priceDiffs, setPriceDiffs] = useState<PriceChangeDiff[]>([]);

  // Stable idempotency key per checkout attempt so double-clicks / retries never create duplicate orders!
  const idempotencyKeyRef = useRef<string>(
    `fm-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  const selectedDelivery =
    storeConfig.deliveryMethods.find((m) => m.id === deliveryMethodId) ??
    storeConfig.deliveryMethods[0];

  const deliveryCostRub = useMemo(() => {
    if (
      selectedDelivery.freeFromRub !== null &&
      subtotalRub >= selectedDelivery.freeFromRub
    ) {
      return 0;
    }
    return selectedDelivery.priceRub;
  }, [selectedDelivery, subtotalRub]);

  const grandTotalRub = subtotalRub + deliveryCostRub;

  const submitOrder = async (acceptLatestPrices = false) => {
    if (phase === "submitting" || items.length === 0) return;

    setPhase("submitting");
    setErrorBanner(null);
    setFieldErrors({});

    try {
      const payload = {
        idempotencyKey: idempotencyKeyRef.current,
        items: items.map((item) => {
          const resolved = resolveVariantById(item.variantId);
          return {
            variantId: item.variantId,
            quantity: item.quantity,
            expectedUnitPriceRub: acceptLatestPrices
              ? resolved?.pricing.priceRub
              : item.addedAtPriceRub,
          };
        }),
        customer: {
          name,
          email,
          phone,
        },
        delivery: {
          methodId: deliveryMethodId,
          address: selectedDelivery.requiresAddress ? address : null,
          comment: comment || null,
        },
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.status === 409 && data.code === "PRICE_CHANGED") {
        // Fresh idempotency key after explicit price consent
        idempotencyKeyRef.current = `fm-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 10)}`;
        setPriceDiffs(data.priceChanges ?? []);
        setPhase("price_changed");
        setErrorBanner(data.error ?? "Цены в заказе обновились.");
        return;
      }

      if (!res.ok || !data.order) {
        setPhase("declined");
        setFieldErrors(data.fieldErrors ?? {});
        setErrorBanner(
          data.error ?? "Не удалось оформить заказ. Проверьте данные и повторите."
        );
        return;
      }

      // Clear ONLY the confirmed items from the cart
      const purchasedIds: string[] = data.order.items.map(
        (i: { variantId: string }) => i.variantId
      );
      clearPurchasedVariants(purchasedIds);

      // Mark that this newly created order should play the authorial purchase finale once
      try {
        sessionStorage.setItem(
          `forma_finale_play_${data.order.orderNumber}`,
          "1"
        );
      } catch {
        // ignore
      }

      router.push(
        `/order/${encodeURIComponent(data.order.orderNumber)}?token=${encodeURIComponent(
          data.order.orderToken
        )}`
      );
    } catch {
      // Network interrupted — status unknown, keep exact same idempotencyKey so safe retry won't duplicate!
      setPhase("unknown");
      setErrorBanner(
        "Связь прервалась во время отправки. Статус заказа неизвестен — нажмите «Проверить и повторить», повторный заказ не создастся."
      );
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitOrder(false);
  };

  const handleConfirmUpdatedPrices = () => {
    acknowledgePriceUpdates();
    setPriceDiffs([]);
    void submitOrder(true);
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-[1440px] px-[3vw] py-16 text-sm text-[#565A64]">
        Подготавливаем оформление...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-[1440px] px-[3vw] py-16">
        <h1 className="text-3xl font-extrabold tracking-[-0.03em]">
          Оформление заказа
        </h1>
        <p className="mt-3 text-sm text-[#565A64]">
          Корзина пуста — сначала добавьте товар.
        </p>
        <Link
          href="/catalog"
          className="mt-6 inline-block rounded-full bg-[#111215] px-7 py-3 text-sm font-semibold text-white"
        >
          Открыть каталог
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-[3vw] pb-28 pt-10 lg:pb-20 lg:pt-14">
      <div className="border-b border-[#E5E6EA] pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6E1329]">
          Оформление без регистрации
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl">
          Оформление заказа
        </h1>
        {storeConfig.orderMode === "demo" && (
          <div
            role="note"
            data-testid="checkout-demo-banner"
            className="mt-4 rounded-xl border border-[#E6CFD5] bg-[#FBF3F5] px-4 py-3 text-xs leading-relaxed text-[#5E1124]"
          >
            <strong>Демонстрационный режим.</strong> {storeConfig.demoNoticeFull}
          </div>
        )}
      </div>

      <form
        onSubmit={handleFormSubmit}
        noValidate
        className="mt-10 grid items-start gap-10 lg:grid-cols-12"
      >
        {/* Left: 1. Contacts -> 2. Delivery -> 3. Payment / Demo confirmation */}
        <div className="space-y-10 lg:col-span-7">
          {/* Step 1: Contacts */}
          <fieldset className="space-y-4">
            <legend className="text-lg font-bold tracking-[-0.02em] text-[#111215]">
              1. Контакты получателя
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-[#4E525C]"
                >
                  Имя и фамилия
                </label>
                <input
                  id="checkout-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Алексей Смирнов"
                  className="mt-1.5 w-full rounded-xl border border-[#DCDFE5] bg-white px-4 py-3 text-sm outline-none focus:border-[#6E1329]"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-[#6E1329]">
                    {fieldErrors.name[0]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-xs font-semibold text-[#4E525C]"
                >
                  Email для подтверждения заказа
                </label>
                <input
                  id="checkout-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="buyer@example.com"
                  className="mt-1.5 w-full rounded-xl border border-[#DCDFE5] bg-white px-4 py-3 text-sm outline-none focus:border-[#6E1329]"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-[#6E1329]">
                    {fieldErrors.email[0]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-semibold text-[#4E525C]"
                >
                  Телефон
                </label>
                <input
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+7 999 000-00-00"
                  className="mt-1.5 w-full rounded-xl border border-[#DCDFE5] bg-white px-4 py-3 text-sm outline-none focus:border-[#6E1329]"
                />
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs text-[#6E1329]">
                    {fieldErrors.phone[0]}
                  </p>
                )}
              </div>
            </div>
          </fieldset>

          {/* Step 2: Delivery Method + Conditional Address */}
          <fieldset className="space-y-4 border-t border-[#E8E9ED] pt-8">
            <legend className="text-lg font-bold tracking-[-0.02em] text-[#111215]">
              2. Способ получения
            </legend>

            <div className="space-y-3">
              {storeConfig.deliveryMethods.map((method) => {
                const selected = method.id === deliveryMethodId;
                const effectivePrice =
                  method.freeFromRub !== null &&
                  subtotalRub >= method.freeFromRub
                    ? 0
                    : method.priceRub;

                return (
                  <label
                    key={method.id}
                    className={`flex cursor-pointer items-start justify-between gap-4 rounded-2xl border p-4 transition ${
                      selected
                        ? "border-[#111215] bg-[#FAFAFB]"
                        : "border-[#E2E4E9] bg-white hover:border-[#B8BCC6]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="deliveryMethod"
                        value={method.id}
                        checked={selected}
                        onChange={() => setDeliveryMethodId(method.id)}
                        className="mt-1 accent-[#6E1329]"
                      />
                      <div>
                        <div className="text-sm font-semibold text-[#111215]">
                          {method.title}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#565A64]">
                          {method.description}
                        </p>
                        <p className="mt-1 text-[11px] text-[#6B707C]">
                          {method.etaNote}
                        </p>
                      </div>
                    </div>
                    <span className="tabular-nums shrink-0 text-sm font-bold text-[#111215]">
                      {effectivePrice === 0
                        ? "Бесплатно"
                        : formatRub(effectivePrice)}
                    </span>
                  </label>
                );
              })}
            </div>

            {selectedDelivery.requiresAddress && (
              <div className="pt-2">
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-semibold text-[#4E525C]"
                >
                  Адрес доставки (город, улица, дом, квартира)
                </label>
                <input
                  id="checkout-address"
                  name="address"
                  type="text"
                  required
                  autoComplete="street-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Москва, ул. Покровка, 18, кв. 12"
                  className="mt-1.5 w-full rounded-xl border border-[#DCDFE5] bg-white px-4 py-3 text-sm outline-none focus:border-[#6E1329]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="checkout-comment"
                className="block text-xs font-semibold text-[#4E525C]"
              >
                Комментарий к получению (необязательно)
              </label>
              <input
                id="checkout-comment"
                name="comment"
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Удобный интервал или пожелания"
                className="mt-1.5 w-full rounded-xl border border-[#DCDFE5] bg-white px-4 py-3 text-sm outline-none focus:border-[#6E1329]"
              />
            </div>
          </fieldset>

          {/* Step 3: Payment Mode (Strictly honest Demo Mode — no fake card fields!) */}
          <fieldset className="space-y-3 border-t border-[#E8E9ED] pt-8">
            <legend className="text-lg font-bold tracking-[-0.02em] text-[#111215]">
              3. Оплата
            </legend>
            <div className="rounded-2xl border border-[#E5E6EA] bg-[#FAFAFB] p-5">
              <div className="text-sm font-semibold text-[#111215]">
                Демонстрационное подтверждение без оплаты
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#565A64]">
                Данные банковских карт не запрашиваются и не передаются. После
                нажатия кнопки сервер проверит наличие и цены, сохранит
                демонстрационный заказ и отправит подтверждение на ваш email
                через настроенный SMTP-транспорт.
              </p>
            </div>
          </fieldset>

          {/* Status & Error Banners */}
          {errorBanner && (
            <div
              role="alert"
              data-testid="checkout-error-banner"
              className="rounded-2xl border border-[#E6C2CB] bg-[#FDF5F7] p-5 text-sm text-[#5E1124]"
            >
              <p className="font-semibold">{errorBanner}</p>

              {phase === "price_changed" && priceDiffs.length > 0 && (
                <div className="mt-3 space-y-2">
                  <ul className="space-y-1 text-xs">
                    {priceDiffs.map((d) => (
                      <li key={d.variantId} className="tabular-nums">
                        {d.officialName} ({d.summaryRu}):{" "}
                        {formatRub(d.expectedPriceRub)} — новая цена{" "}
                        <strong>{formatRub(d.currentPriceRub)}</strong>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={handleConfirmUpdatedPrices}
                    className="rounded-full bg-[#6E1329] px-5 py-2 text-xs font-semibold text-white"
                  >
                    Согласиться с новой ценой и оформить
                  </button>
                </div>
              )}

              {phase === "unknown" && (
                <button
                  type="button"
                  onClick={() => void submitOrder(false)}
                  className="mt-3 rounded-full bg-[#111215] px-5 py-2 text-xs font-semibold text-white"
                >
                  Проверить статус и повторить
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right: Order Summary visible before final click */}
        <aside className="rounded-2xl border border-[#E5E6EA] bg-[#FAFAFB] p-6 lg:sticky lg:top-24 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-[-0.02em]">Ваш заказ</h2>
            <Link
              href="/cart"
              className="text-xs font-semibold text-[#6E1329] hover:underline"
            >
              Изменить корзину
            </Link>
          </div>

          <ul className="mt-5 divide-y divide-[#E8E9ED]">
            {items.map((item) => {
              const resolved = resolveVariantById(item.variantId);
              if (!resolved) return null;
              return (
                <li key={item.variantId} className="flex items-center gap-3.5 py-3.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolved.product.media.studioView(
                      resolved.variant.finishId
                    )}
                    alt={resolved.product.officialName}
                    className="h-14 w-16 shrink-0 rounded-lg bg-[#1C1E23] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-[#111215]">
                      {resolved.product.officialName}
                    </div>
                    <div className="truncate text-xs text-[#565A64]">
                      {resolved.variant.summaryRu} × {item.quantity}
                    </div>
                  </div>
                  <div className="tabular-nums shrink-0 text-sm font-bold">
                    {formatRub(resolved.pricing.priceRub * item.quantity)}
                  </div>
                </li>
              );
            })}
          </ul>

          <dl className="mt-4 space-y-2.5 border-t border-[#E5E6EA] pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#565A64]">
                Товары ({pluralRu(totalCount, "шт.", "шт.", "шт.")})
              </dt>
              <dd className="tabular-nums font-medium">
                {formatRub(subtotalRub)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#565A64]">{selectedDelivery.title}</dt>
              <dd className="tabular-nums font-medium">
                {deliveryCostRub === 0
                  ? "Бесплатно"
                  : formatRub(deliveryCostRub)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-[#E5E6EA] pt-3">
              <dt className="text-base font-bold">Итого</dt>
              <dd
                data-testid="checkout-total"
                className="tabular-nums text-2xl font-extrabold text-[#111215]"
              >
                {formatRub(grandTotalRub)}
              </dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={phase === "submitting"}
            data-testid="checkout-submit-btn"
            className="mt-6 hidden w-full rounded-full bg-[#111215] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#6E1329] disabled:opacity-55 lg:block"
          >
            {phase === "submitting"
              ? "Проверяем и оформляем..."
              : "Подтвердить тестовый заказ"}
          </button>
        </aside>

        {/* Mobile sticky bottom summary & submit bar (respects on-screen keyboard) */}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E5E6EA] bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-[11px] text-[#565A64]">Итого (демо)</div>
              <div className="tabular-nums text-lg font-extrabold text-[#111215]">
                {formatRub(grandTotalRub)}
              </div>
            </div>
            <button
              type="submit"
              disabled={phase === "submitting"}
              className="rounded-full bg-[#111215] px-6 py-3 text-sm font-semibold text-white disabled:opacity-55"
            >
              {phase === "submitting" ? "Оформляем..." : "Подтвердить заказ"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
