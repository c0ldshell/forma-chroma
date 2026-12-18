import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { getServerMailConfig, getStorePublicConfig } from "@/config/store";
import { formatRub } from "@/lib/format";
import {
  findMailByDedupeKey,
  upsertMailQueueEntry,
  type MailDeliveryStatus,
  type MailQueueEntry,
  type OrderRecord,
} from "@/lib/storage";

/**
 * Strips CR/LF and ASCII control characters to prevent SMTP header injection.
 */
export function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n\0-\x1F\x7F]+/g, " ").trim();
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Simple in-memory sliding-window rate limiter per client IP / route
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(bucketKey) ?? []).filter(
    (ts) => now - ts < windowMs
  );
  if (timestamps.length >= maxRequests) {
    rateBuckets.set(bucketKey, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(bucketKey, timestamps);
  return true;
}

export interface SendMailResult {
  status: MailDeliveryStatus;
  messageId: string | null;
  detail: string;
  queueId: string;
  deduplicated: boolean;
}

async function dispatchThroughSmtp(entry: MailQueueEntry): Promise<SendMailResult> {
  const cfg = getServerMailConfig();

  // Check allowlist if configured (for safe testing on explicitly allowed addresses)
  if (cfg.testAllowlist.length > 0) {
    const targetAddr = entry.to.toLowerCase();
    const isAllowed = cfg.testAllowlist.some((allowed) =>
      targetAddr.includes(allowed)
    );
    if (!isAllowed) {
      entry.status = "blocked_by_allowlist";
      entry.lastError =
        "Адрес получателя не входит в MAIL_TEST_ALLOWLIST для тестовой отправки.";
      entry.updatedAt = new Date().toISOString();
      upsertMailQueueEntry(entry);
      return {
        status: "blocked_by_allowlist",
        messageId: null,
        detail: entry.lastError,
        queueId: entry.id,
        deduplicated: false,
      };
    }
  }

  if (!cfg.configured || !cfg.host) {
    entry.status = "unconfigured";
    entry.lastError =
      "Почтовый SMTP-сервер не настроен в серверном окружении (SMTP_HOST).";
    entry.updatedAt = new Date().toISOString();
    upsertMailQueueEntry(entry);
    return {
      status: "unconfigured",
      messageId: null,
      detail: entry.lastError,
      queueId: entry.id,
      deduplicated: false,
    };
  }

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth:
      cfg.user && cfg.pass
        ? {
            user: cfg.user,
            pass: cfg.pass,
          }
        : undefined,
    tls: {
      rejectUnauthorized: cfg.tlsRejectUnauthorized,
    },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });

  let lastErrorMsg = "Неизвестная ошибка SMTP-транспорта";

  while (entry.attempts < entry.maxAttempts) {
    entry.attempts += 1;
    entry.updatedAt = new Date().toISOString();
    upsertMailQueueEntry(entry);

    try {
      const info = await transporter.sendMail({
        from: sanitizeHeaderValue(cfg.from),
        to: sanitizeHeaderValue(entry.to),
        replyTo: entry.replyTo ? sanitizeHeaderValue(entry.replyTo) : undefined,
        subject: sanitizeHeaderValue(entry.subject),
        text: entry.text,
        html: entry.html,
      });

      entry.status = "accepted_by_provider";
      entry.messageId = info.messageId ?? null;
      entry.lastError = null;
      entry.updatedAt = new Date().toISOString();
      upsertMailQueueEntry(entry);

      return {
        status: "accepted_by_provider",
        messageId: entry.messageId,
        detail:
          "Письмо принято почтовым сервером (статус доставки в ящик подтверждается провайдером отдельно).",
        queueId: entry.id,
        deduplicated: false,
      };
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Ошибка отправки через SMTP";
      lastErrorMsg = message;
      entry.lastError = lastErrorMsg;
      entry.updatedAt = new Date().toISOString();
      upsertMailQueueEntry(entry);

      // Retry only transient 4xx / network errors, stop immediately on permanent 5xx
      const responseCode =
        typeof err === "object" && err !== null && "responseCode" in err
          ? Number((err as { responseCode?: number }).responseCode)
          : 0;
      if (responseCode >= 500 && responseCode < 600) {
        break;
      }
      if (entry.attempts < entry.maxAttempts) {
        await new Promise((r) => setTimeout(r, 250 * entry.attempts));
      }
    }
  }

  entry.status = "failed";
  entry.lastError = lastErrorMsg;
  entry.updatedAt = new Date().toISOString();
  upsertMailQueueEntry(entry);

  return {
    status: "failed",
    messageId: null,
    detail: lastErrorMsg,
    queueId: entry.id,
    deduplicated: false,
  };
}

export async function sendOrderConfirmationEmail(
  order: OrderRecord
): Promise<SendMailResult> {
  const dedupeKey = `order:${order.orderNumber}`;
  const existing = findMailByDedupeKey(dedupeKey);
  if (existing && existing.status === "accepted_by_provider") {
    return {
      status: existing.status,
      messageId: existing.messageId,
      detail: "Письмо по этому заказу уже было принято почтовым сервером ранее.",
      queueId: existing.id,
      deduplicated: true,
    };
  }

  const store = getStorePublicConfig();
  const cfg = getServerMailConfig();
  const isDemo = order.orderMode === "demo";

  const subject = isDemo
    ? `[Демозаказ] Подтверждение заказа ${order.orderNumber} — ${store.storeName}`
    : `Подтверждение заказа ${order.orderNumber} — ${store.storeName}`;

  const itemLinesText = order.items
    .map(
      (item) =>
        `• ${item.officialName} (${item.summaryRu}) × ${item.quantity} — ${formatRub(item.lineTotalRub)}`
    )
    .join("\n");

  const text = [
    isDemo
      ? "ДЕМОНСТРАЦИОННЫЙ ЗАКАЗ — тестовое оформление, деньги не списаны."
      : `Заказ ${order.orderNumber} принят в ${store.storeName}.`,
    "",
    `Номер заказа: ${order.orderNumber}`,
    `Дата: ${new Date(order.createdAt).toLocaleString("ru-RU")}`,
    "",
    "Состав заказа:",
    itemLinesText,
    "",
    `Получение: ${order.delivery.methodTitle}${order.delivery.address ? ` (${order.delivery.address})` : ""}`,
    `Доставка: ${order.delivery.priceRub === 0 ? "Бесплатно" : formatRub(order.delivery.priceRub)}`,
    `Итого: ${formatRub(order.totalRub)}`,
    "",
    `Связаться с магазином: ${store.email}${store.phone ? ` · ${store.phone}` : ""}`,
    "forma — независимый магазин техники Apple.",
  ].join("\n");

  const itemsRowsHtml = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #ececef;color:#111215;font-size:14px;">
          <strong>${escapeHtml(item.officialName)}</strong><br/>
          <span style="color:#5c606a;font-size:13px;">${escapeHtml(item.summaryRu)} · ${item.quantity} шт.</span>
        </td>
        <td align="right" style="padding:12px 0;border-bottom:1px solid #ececef;color:#111215;font-size:14px;white-space:nowrap;">
          ${escapeHtml(formatRub(item.lineTotalRub))}
        </td>
      </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="ru">
<body style="margin:0;padding:24px;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111215;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e6ea;">
    <tr>
      <td style="height:6px;background:#6E1329;font-size:0;line-height:0;">&nbsp;</td>
    </tr>
    <tr>
      <td style="padding:28px 32px 16px;">
        <div style="font-size:20px;font-weight:800;letter-spacing:-0.04em;color:#111215;">forma</div>
        ${
          isDemo
            ? `<div style="margin-top:14px;padding:10px 14px;background:#fbf3f5;border-left:3px solid #6E1329;color:#5a0f22;font-size:13px;">
                <strong>Демонстрационный заказ.</strong> Оплата не проводилась, деньги не списаны.
               </div>`
            : ""
        }
        <h1 style="margin:18px 0 6px;font-size:22px;font-weight:700;letter-spacing:-0.02em;">Заказ ${escapeHtml(order.orderNumber)}</h1>
        <p style="margin:0;color:#565a64;font-size:14px;">Здравствуйте, ${escapeHtml(order.customer.name)}. Ниже — сохранённый состав и условия получения.</p>
      </td>
    </tr>
    <tr>
      <td style="padding:8px 32px 20px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${itemsRowsHtml}
          <tr>
            <td style="padding:12px 0 4px;color:#565a64;font-size:14px;">Получение: ${escapeHtml(order.delivery.methodTitle)}</td>
            <td align="right" style="padding:12px 0 4px;color:#111215;font-size:14px;">${order.delivery.priceRub === 0 ? "Бесплатно" : escapeHtml(formatRub(order.delivery.priceRub))}</td>
          </tr>
          <tr>
            <td style="padding:10px 0 0;font-size:16px;font-weight:700;">Итого</td>
            <td align="right" style="padding:10px 0 0;font-size:16px;font-weight:700;">${escapeHtml(formatRub(order.totalRub))}</td>
          </tr>
        </table>
        ${
          order.delivery.address
            ? `<p style="margin:14px 0 0;color:#565a64;font-size:13px;">Адрес: ${escapeHtml(order.delivery.address)}</p>`
            : ""
        }
      </td>
    </tr>
    <tr>
      <td style="padding:18px 32px 28px;border-top:1px solid #ececef;color:#565a64;font-size:12px;line-height:1.5;">
        Ответить по заказу: <a href="mailto:${escapeHtml(store.email)}" style="color:#6E1329;text-decoration:none;">${escapeHtml(store.email)}</a>${store.phone ? ` · ${escapeHtml(store.phone)}` : ""}<br/>
        forma — независимый магазин техники Apple.
      </td>
    </tr>
  </table>
</body>
</html>`;

  const entry: MailQueueEntry = {
    id: crypto.randomUUID(),
    dedupeKey,
    kind: "order_confirmation",
    to: order.customer.email,
    replyTo: store.email,
    subject,
    text,
    html,
    attempts: 0,
    maxAttempts: cfg.maxRetries,
    status: "queued",
    messageId: null,
    lastError: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  upsertMailQueueEntry(entry);

  return dispatchThroughSmtp(entry);
}

export async function sendContactNoteEmail(params: {
  submissionId: string;
  visitorEmail: string;
  message: string;
  productName?: string | null;
  variantSummary?: string | null;
  productSlug?: string | null;
}): Promise<SendMailResult> {
  const cfg = getServerMailConfig();
  const dedupeKey = `contact:${params.submissionId}`;

  const subject = params.productName
    ? `Записка в forma — вопрос о ${params.productName}`
    : "Записка в forma — обращение с сайта";

  const text = [
    "Новое сообщение из формы «Записка в магазин» (forma).",
    "",
    `Отправитель (Reply-To): ${params.visitorEmail}`,
    params.productName
      ? `Товар: ${params.productName}${params.variantSummary ? ` (${params.variantSummary})` : ""}`
      : null,
    "",
    "Сообщение:",
    params.message,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  const html = `<!doctype html>
<html lang="ru">
<body style="margin:0;padding:24px;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111215;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;margin:0 auto;background:#ffffff;border:1px solid #e5e6ea;">
    <tr>
      <td style="height:6px;background:#6E1329;font-size:0;line-height:0;">&nbsp;</td>
    </tr>
    <tr>
      <td style="padding:26px 30px;">
        <div style="font-size:18px;font-weight:800;letter-spacing:-0.04em;color:#111215;">forma · записка</div>
        <p style="margin:14px 0 6px;font-size:13px;color:#565a64;">От: <strong style="color:#111215;">${escapeHtml(params.visitorEmail)}</strong></p>
        ${
          params.productName
            ? `<div style="margin:12px 0;padding:10px 14px;background:#fbf3f5;border-left:3px solid #6E1329;font-size:13px;">
                <strong>${escapeHtml(params.productName)}</strong>${params.variantSummary ? ` — ${escapeHtml(params.variantSummary)}` : ""}
               </div>`
            : ""
        }
        <div style="margin-top:16px;padding-top:14px;border-top:1px solid #ececef;font-size:15px;line-height:1.55;white-space:pre-wrap;">${escapeHtml(params.message)}</div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const entry: MailQueueEntry = {
    id: crypto.randomUUID(),
    dedupeKey,
    kind: "contact_inquiry",
    to: cfg.storeInbox,
    replyTo: params.visitorEmail,
    subject,
    text,
    html,
    attempts: 0,
    maxAttempts: cfg.maxRetries,
    status: "queued",
    messageId: null,
    lastError: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  upsertMailQueueEntry(entry);

  return dispatchThroughSmtp(entry);
}
