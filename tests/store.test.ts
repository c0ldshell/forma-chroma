import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { SMTPServer } from "smtp-server";
import { CATEGORIES, HERO_SCENES, PRODUCTS } from "@/data/registry";
import { getStorePrice } from "@/data/store-pricing";
import { resolveVariantById } from "@/data/catalog-helpers";
import { formatRub, formatRubFrom, pluralRu } from "@/lib/format";
import {
  sanitizeHeaderValue,
  sendContactNoteEmail,
  sendOrderConfirmationEmail,
} from "@/lib/mailer";
import {
  findOrderByToken,
  generateOrderNumber,
  generateOrderToken,
  saveOrder,
  type OrderRecord,
} from "@/lib/storage";

describe("Product Registry & Store Pricing Integrity", () => {
  it("covers all 6 categories with non-empty product sets and hero representatives", () => {
    expect(CATEGORIES).toHaveLength(6);
    expect(HERO_SCENES).toHaveLength(6);
    expect(HERO_SCENES[0].product.slug).toBe("iphone-18-pro");
    expect(HERO_SCENES[0].product.defaultFinishId).toBe("burgundy");

    for (const cat of CATEGORIES) {
      const items = PRODUCTS.filter((p) => p.category === cat.id);
      expect(items.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("verifies iPhone 18 Pro has all four September 2026 finishes (Burgundy, Glacier, Silver, Black)", () => {
    const pro = PRODUCTS.find((p) => p.slug === "iphone-18-pro")!;
    expect(pro.finishes.map((f) => f.id)).toEqual([
      "burgundy",
      "glacier",
      "silver",
      "black",
    ]);
  });

  it("maps every single variantId to an authoritative store price and valid compatibility links", () => {
    const seenIds = new Set<string>();
    const slugs = new Set(PRODUCTS.map((p) => p.slug));

    for (const p of PRODUCTS) {
      expect(p.variants.length).toBeGreaterThan(0);
      expect(p.specSources.length).toBeGreaterThan(0);

      for (const accSlug of p.compatibleAccessorySlugs) {
        expect(slugs.has(accSlug)).toBe(true);
      }

      for (const v of p.variants) {
        expect(seenIds.has(v.variantId)).toBe(false);
        seenIds.add(v.variantId);
        const price = getStorePrice(v.variantId);
        expect(price).toBeDefined();
        expect(price!.priceRub).toBeGreaterThan(0);
        const resolved = resolveVariantById(v.variantId);
        expect(resolved?.product.slug).toBe(p.slug);
      }
    }
  });

  it("formats rubles and Russian plurals cleanly with NBSP", () => {
    expect(formatRub(139990)).toBe("139\u00A0990\u00A0₽");
    expect(formatRubFrom(139990)).toBe("от\u00A0139\u00A0990\u00A0₽");
    expect(pluralRu(1, "товар", "товара", "товаров")).toBe("1\u00A0товар");
    expect(pluralRu(2, "товар", "товара", "товаров")).toBe("2\u00A0товара");
    expect(pluralRu(5, "товар", "товара", "товаров")).toBe("5\u00A0товаров");
  });
});

describe("Order Isolation & Real Local SMTP Transport Interceptor", () => {
  let tmpDir: string;
  let smtpServer: SMTPServer;
  let smtpPort: number;
  let failNextSmtp = false;
  const capturedMessages: { envelopeFrom: string; envelopeTo: string[]; raw: string }[] = [];

  beforeAll(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "forma-test-data-"));
    process.env.FORMA_DATA_DIR = tmpDir;

    smtpServer = new SMTPServer({
      authOptional: true,
      disabledCommands: ["STARTTLS"],
      onRcptTo(address, _session, callback) {
        if (failNextSmtp) {
          const err = new Error("550 Mailbox rejected for test") as Error & {
            responseCode?: number;
          };
          err.responseCode = 550;
          return callback(err);
        }
        return callback();
      },
      onData(stream, session, callback) {
        const chunks: Buffer[] = [];
        stream.on("data", (c: Buffer) => chunks.push(c));
        stream.on("end", () => {
          capturedMessages.push({
            envelopeFrom: session.envelope.mailFrom
              ? session.envelope.mailFrom.address
              : "",
            envelopeTo: session.envelope.rcptTo.map((r) => r.address),
            raw: Buffer.concat(chunks).toString("utf-8"),
          });
          callback();
        });
      },
    });

    await new Promise<void>((resolve) => {
      smtpServer.listen(0, "127.0.0.1", () => {
        const addr = smtpServer.server.address();
        smtpPort = typeof addr === "object" && addr ? addr.port : 0;
        resolve();
      });
    });

    process.env.SMTP_HOST = "127.0.0.1";
    process.env.SMTP_PORT = String(smtpPort);
    process.env.SMTP_SECURE = "false";
    process.env.MAIL_FROM = "forma <no-reply@forma-store.example>";
    process.env.MAIL_STORE_INBOX = "inbox@forma-store.example";
    process.env.MAIL_TEST_ALLOWLIST = "";
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => smtpServer.close(() => resolve()));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("sanitizes SMTP header injection attempts", () => {
    const clean = sanitizeHeaderValue("buyer@example.com\r\nBcc: evil@attacker.tld");
    expect(clean).not.toContain("\r");
    expect(clean).not.toContain("\n");
  });

  it("isolates order lookup strictly behind cryptographic capability token", () => {
    const token = generateOrderToken();
    const orderNumber = generateOrderNumber();
    const order: OrderRecord = {
      orderNumber,
      orderToken: token,
      idempotencyKey: "idem-iso-1",
      createdAt: new Date().toISOString(),
      orderMode: "demo",
      paymentMode: "demo",
      status: "confirmed_demo",
      customer: { name: "Тест", email: "buyer@forma-store.example", phone: "+79990001122" },
      delivery: { methodId: "pickup", methodTitle: "Самовывоз", address: null, comment: null, priceRub: 0 },
      items: [
        {
          variantId: "iphone-18-pro-burgundy-256gb",
          productSlug: "iphone-18-pro",
          officialName: "iPhone 18 Pro",
          summaryRu: "Burgundy, 256 ГБ",
          finishId: "burgundy",
          sku: "IP18P-BUR-256GB",
          quantity: 1,
          unitPriceRub: 139990,
          lineTotalRub: 139990,
          thumbnailPath: "/studio/iphone-18-pro/studio-burgundy.png",
        },
      ],
      subtotalRub: 139990,
      totalRub: 139990,
      mailStatus: "queued",
      mailMessageId: null,
      mailDetail: null,
    };
    saveOrder(order);

    expect(findOrderByToken(orderNumber, token)?.orderNumber).toBe(orderNumber);
    expect(findOrderByToken(orderNumber, "wrong-token-value-123456")).toBeNull();
  });

  it("delivers contact note via real SMTP with validated Reply-To header", async () => {
    const res = await sendContactNoteEmail({
      submissionId: "sub-test-1",
      visitorEmail: "visitor@test-allowed.example",
      message: "Подскажите, есть ли iPhone 18 Pro Burgundy 512 ГБ для самовывоза?",
      productName: "iPhone 18 Pro",
      variantSummary: "Burgundy, 512 ГБ",
      productSlug: "iphone-18-pro",
    });

    expect(res.status).toBe("accepted_by_provider");
    expect(res.messageId).toBeTruthy();

    const last = capturedMessages[capturedMessages.length - 1];
    expect(last.envelopeTo).toContain("inbox@forma-store.example");
    expect(last.raw).toContain("Reply-To: visitor@test-allowed.example");
  });

  it("delivers demo transactional order email via real SMTP and deduplicates repeats", async () => {
    const order: OrderRecord = {
      orderNumber: "FM-26-TEST01",
      orderToken: generateOrderToken(),
      idempotencyKey: "idem-mail-1",
      createdAt: new Date().toISOString(),
      orderMode: "demo",
      paymentMode: "demo",
      status: "confirmed_demo",
      customer: { name: "Иван Петров", email: "buyer@test-allowed.example", phone: "+79991112233" },
      delivery: { methodId: "pickup", methodTitle: "Самовывоз из точки forma", address: null, comment: null, priceRub: 0 },
      items: [
        {
          variantId: "iphone-18-pro-burgundy-256gb",
          productSlug: "iphone-18-pro",
          officialName: "iPhone 18 Pro",
          summaryRu: "Burgundy, 256 ГБ",
          finishId: "burgundy",
          sku: "IP18P-BUR-256GB",
          quantity: 1,
          unitPriceRub: 139990,
          lineTotalRub: 139990,
          thumbnailPath: "/studio/iphone-18-pro/studio-burgundy.png",
        },
      ],
      subtotalRub: 139990,
      totalRub: 139990,
      mailStatus: "queued",
      mailMessageId: null,
      mailDetail: null,
    };

    const first = await sendOrderConfirmationEmail(order);
    expect(first.status).toBe("accepted_by_provider");
    expect(first.deduplicated).toBe(false);

    const rawMsg = capturedMessages[capturedMessages.length - 1].raw;
    expect(rawMsg).toContain("FM-26-TEST01");
    expect(rawMsg).toContain("#6E1329");

    // Repeating same order event MUST NOT send a second email
    const countBefore = capturedMessages.length;
    const second = await sendOrderConfirmationEmail(order);
    expect(second.deduplicated).toBe(true);
    expect(capturedMessages.length).toBe(countBefore);
  });

  it("reports honest SMTP failure status without crashing when provider rejects", async () => {
    failNextSmtp = true;
    try {
      const res = await sendContactNoteEmail({
        submissionId: "sub-fail-1",
        visitorEmail: "fail@test-allowed.example",
        message: "Проверка отказа почтового провайдера.",
      });
      expect(res.status).toBe("failed");
      expect(res.messageId).toBeNull();
    } finally {
      failNextSmtp = false;
    }
  });
});
