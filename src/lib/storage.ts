import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getDataDir } from "@/config/store";

export type OrderStatus =
  | "confirmed_demo"
  | "confirmed_live"
  | "pending"
  | "declined"
  | "unknown";

export type MailDeliveryStatus =
  | "queued"
  | "accepted_by_provider"
  | "failed"
  | "unconfigured"
  | "blocked_by_allowlist";

export interface OrderItemRecord {
  variantId: string;
  productSlug: string;
  officialName: string;
  summaryRu: string;
  finishId: string;
  sku: string;
  quantity: number;
  unitPriceRub: number;
  lineTotalRub: number;
  thumbnailPath: string;
}

export interface OrderRecord {
  orderNumber: string;
  /** Cryptographic capability token — isolates customer order access */
  orderToken: string;
  idempotencyKey: string;
  createdAt: string;
  orderMode: "demo" | "live";
  paymentMode: "demo" | "live";
  status: OrderStatus;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  delivery: {
    methodId: "pickup" | "courier_city" | "courier_ru";
    methodTitle: string;
    address: string | null;
    comment: string | null;
    priceRub: number;
  };
  items: OrderItemRecord[];
  subtotalRub: number;
  totalRub: number;
  mailStatus: MailDeliveryStatus;
  mailMessageId: string | null;
  mailDetail: string | null;
}

export interface ContactSubmissionRecord {
  id: string;
  createdAt: string;
  replyToEmail: string;
  message: string;
  attachedProductSlug: string | null;
  attachedVariantId: string | null;
  attachedSummaryRu: string | null;
  mailStatus: MailDeliveryStatus;
  mailMessageId: string | null;
  mailDetail: string | null;
}

export interface MailQueueEntry {
  id: string;
  dedupeKey: string;
  kind: "order_confirmation" | "contact_inquiry";
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
  attempts: number;
  maxAttempts: number;
  status: MailDeliveryStatus;
  messageId: string | null;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
}

function resolveDataPath(filename: string): string {
  const dir = path.resolve(process.cwd(), getDataDir());
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return path.join(dir, filename);
}

function readJsonArray<T>(filename: string): T[] {
  const fullPath = resolveDataPath(filename);
  if (!fs.existsSync(fullPath)) return [];
  try {
    const raw = fs.readFileSync(fullPath, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonAtomic<T>(filename: string, records: T[]): void {
  const fullPath = resolveDataPath(filename);
  const tmpPath = `${fullPath}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(records, null, 2), "utf-8");
  fs.renameSync(tmpPath, fullPath);
}

export function generateOrderToken(): string {
  return crypto.randomBytes(24).toString("hex");
}

export function generateOrderNumber(): string {
  const randomCode = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `FM-26-${randomCode}`;
}

export function findOrderByIdempotencyKey(key: string): OrderRecord | null {
  const orders = readJsonArray<OrderRecord>("orders.json");
  return orders.find((o) => o.idempotencyKey === key) ?? null;
}

export function findOrderByToken(
  orderNumber: string,
  orderToken: string
): OrderRecord | null {
  const orders = readJsonArray<OrderRecord>("orders.json");
  const match = orders.find((o) => o.orderNumber === orderNumber);
  if (!match) return null;
  // Constant-time token comparison to prevent order enumeration
  const expected = Buffer.from(match.orderToken, "utf-8");
  const received = Buffer.from(orderToken, "utf-8");
  if (expected.length !== received.length) return null;
  if (!crypto.timingSafeEqual(expected, received)) return null;
  return match;
}

export function saveOrder(order: OrderRecord): void {
  const orders = readJsonArray<OrderRecord>("orders.json");
  const idx = orders.findIndex((o) => o.orderNumber === order.orderNumber);
  if (idx >= 0) {
    orders[idx] = order;
  } else {
    orders.push(order);
  }
  writeJsonAtomic("orders.json", orders);
}

export function saveContactSubmission(record: ContactSubmissionRecord): void {
  const items = readJsonArray<ContactSubmissionRecord>("contacts.json");
  items.push(record);
  writeJsonAtomic("contacts.json", items);
}

export function listMailQueue(): MailQueueEntry[] {
  return readJsonArray<MailQueueEntry>("mail-queue.json");
}

export function findMailByDedupeKey(dedupeKey: string): MailQueueEntry | null {
  const items = readJsonArray<MailQueueEntry>("mail-queue.json");
  return items.find((e) => e.dedupeKey === dedupeKey) ?? null;
}

export function upsertMailQueueEntry(entry: MailQueueEntry): void {
  const items = readJsonArray<MailQueueEntry>("mail-queue.json");
  const idx = items.findIndex((e) => e.id === entry.id);
  if (idx >= 0) {
    items[idx] = entry;
  } else {
    items.push(entry);
  }
  writeJsonAtomic("mail-queue.json", items);
}
