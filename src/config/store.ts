export type OrderMode = "demo" | "live";

export interface DeliveryMethodConfig {
  id: "pickup" | "courier_city" | "courier_ru";
  title: string;
  description: string;
  priceRub: number;
  freeFromRub: number | null;
  requiresAddress: boolean;
  etaNote: string;
}

export interface StorePublicConfig {
  storeName: string;
  conceptName: string;
  isIndependentStore: boolean;
  orderMode: OrderMode;
  paymentMode: OrderMode;
  demoNoticeShort: string;
  demoNoticeFull: string;
  city: string;
  address: string | null;
  hours: string | null;
  email: string;
  phone: string | null;
  deliveryMethods: DeliveryMethodConfig[];
  warrantySummary: string;
  returnSummary: string;
  pickupSummary: string;
}

function readEnv(key: string): string | undefined {
  const value = process.env[key];
  if (!value) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function getStorePublicConfig(): StorePublicConfig {
  const orderMode: OrderMode =
    readEnv("FORMA_ORDER_MODE") === "live" ? "live" : "demo";
  const paymentMode: OrderMode =
    readEnv("FORMA_PAYMENT_MODE") === "live" ? "live" : "demo";

  const city = readEnv("FORMA_STORE_CITY") ?? "Москва";
  const address = readEnv("FORMA_STORE_ADDRESS") ?? null;
  const hours = readEnv("FORMA_STORE_HOURS") ?? null;
  const email = readEnv("FORMA_STORE_EMAIL") ?? "hello@forma-store.example";
  const phone = readEnv("FORMA_STORE_PHONE") ?? null;

  return {
    storeName: readEnv("FORMA_STORE_NAME") ?? "forma",
    conceptName: "CHROMA",
    isIndependentStore: true,
    orderMode,
    paymentMode,
    demoNoticeShort:
      "Деморежим: заказ тестовый, оплата не проводится, данные карт не собираются.",
    demoNoticeFull:
      "Магазин работает в демонстрационном режиме оформления. Подтверждение создаёт тестовый заказ без списания средств и без ввода платёжных реквизитов. Почтовые уведомления работают независимо и отправляются через настроенный серверный транспорт.",
    city,
    address,
    hours,
    email,
    phone,
    deliveryMethods: [
      {
        id: "pickup",
        title: "Самовывоз из точки forma",
        description: address
          ? `Выдача по адресу: ${address}. Проверка комплектации при получении.`
          : "Адрес точки выдачи задаётся в конфигурации магазина. Проверка комплектации при получении.",
        priceRub: 0,
        freeFromRub: null,
        requiresAddress: false,
        etaNote: "Срок готовности уточняется в письме после подтверждения",
      },
      {
        id: "courier_city",
        title: `Курьером по городу (${city})`,
        description:
          "Доставка в согласованный интервал. Проверка серийного номера и упаковки при вручении.",
        priceRub: 790,
        freeFromRub: 50000,
        requiresAddress: true,
        etaNote: "Интервал согласуется по почте после подтверждения заказа",
      },
      {
        id: "courier_ru",
        title: "Доставка по России",
        description:
          "Застрахованная курьерская пересылка в жёсткой транспортной упаковке.",
        priceRub: 1490,
        freeFromRub: 150000,
        requiresAddress: true,
        etaNote: "Срок зависит от региона и указывается при подтверждении",
      },
    ],
    warrantySummary:
      "12 месяцев гарантийной поддержки независимого магазина forma по чеку и серийному номеру устройства.",
    returnSummary:
      "Возврат или обмен товара надлежащего вида в течение 7 дней при дистанционной покупке, в заводской комплектации без следов активации.",
    pickupSummary: address
      ? `Самовывоз в ${city}: ${address}${hours ? ` (${hours})` : ""}.`
      : `Самовывоз доступен после настройки адреса в конфигурации магазина (FORMA_STORE_ADDRESS).`,
  };
}

export interface ServerMailConfig {
  configured: boolean;
  host: string | null;
  port: number;
  secure: boolean;
  user: string | null;
  pass: string | null;
  tlsRejectUnauthorized: boolean;
  from: string;
  storeInbox: string;
  testAllowlist: string[];
  maxRetries: number;
}

export function getServerMailConfig(): ServerMailConfig {
  const host = readEnv("SMTP_HOST") ?? null;
  const portRaw = Number(readEnv("SMTP_PORT") ?? "465");
  const port = Number.isFinite(portRaw) && portRaw > 0 ? portRaw : 465;
  const secure = (readEnv("SMTP_SECURE") ?? "true").toLowerCase() !== "false";
  const user = readEnv("SMTP_USER") ?? null;
  const pass = readEnv("SMTP_PASS") ?? null;
  const tlsRejectUnauthorized =
    (readEnv("SMTP_TLS_REJECT_UNAUTHORIZED") ?? "true").toLowerCase() !==
    "false";
  const from = readEnv("MAIL_FROM") ?? "forma <no-reply@forma-store.example>";
  const storeInbox =
    readEnv("MAIL_STORE_INBOX") ??
    readEnv("FORMA_STORE_EMAIL") ??
    "hello@forma-store.example";
  const allowlistRaw = readEnv("MAIL_TEST_ALLOWLIST") ?? "";
  const testAllowlist = allowlistRaw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  const maxRetriesRaw = Number(readEnv("MAIL_MAX_RETRIES") ?? "3");
  const maxRetries =
    Number.isFinite(maxRetriesRaw) && maxRetriesRaw >= 1
      ? Math.min(5, Math.floor(maxRetriesRaw))
      : 3;

  // Local test SMTP servers may run without auth; remote hosts generally have host + from.
  const configured = Boolean(host && from && storeInbox);

  return {
    configured,
    host,
    port,
    secure,
    user,
    pass,
    tlsRejectUnauthorized,
    from,
    storeInbox,
    testAllowlist,
    maxRetries,
  };
}

export function getDataDir(): string {
  return readEnv("FORMA_DATA_DIR") ?? "./data";
}
