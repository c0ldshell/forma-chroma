import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStorePublicConfig } from "@/config/store";
import { resolveVariantById } from "@/data/catalog-helpers";
import { checkRateLimit, sendOrderConfirmationEmail } from "@/lib/mailer";
import {
  findOrderByIdempotencyKey,
  generateOrderNumber,
  generateOrderToken,
  saveOrder,
  type OrderItemRecord,
  type OrderRecord,
} from "@/lib/storage";

const CreateOrderSchema = z.object({
  idempotencyKey: z.string().min(8).max(128),
  items: z
    .array(
      z.object({
        variantId: z.string().min(2).max(120),
        quantity: z.number().int().min(1).max(10),
        expectedUnitPriceRub: z.number().int().positive().optional(),
      })
    )
    .min(1)
    .max(20),
  customer: z.object({
    name: z.string().trim().min(2, "Укажите имя").max(120),
    email: z.string().trim().email("Проверьте формат электронной почты").max(160),
    phone: z.string().trim().min(6, "Укажите телефон для связи").max(40),
  }),
  delivery: z.object({
    methodId: z.enum(["pickup", "courier_city", "courier_ru"]),
    address: z.string().trim().max(300).optional().nullable(),
    comment: z.string().trim().max(500).optional().nullable(),
  }),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`orders:${ip}`, 20, 60_000)) {
    return NextResponse.json(
      {
        code: "RATE_LIMITED",
        error: "Слишком много попыток оформления подряд. Подождите минуту и повторите.",
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { code: "INVALID_JSON", error: "Некорректный формат запроса." },
      { status: 400 }
    );
  }

  const parsed = CreateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        error: "Проверьте заполненные поля формы.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const input = parsed.data;

  // Idempotency protection against double clicks, payment reload, or retry after drop
  const existing = findOrderByIdempotencyKey(input.idempotencyKey);
  if (existing) {
    return NextResponse.json(
      {
        order: existing,
        deduplicated: true,
      },
      { status: 200 }
    );
  }

  const store = getStorePublicConfig();
  const deliveryMethod = store.deliveryMethods.find(
    (m) => m.id === input.delivery.methodId
  );
  if (!deliveryMethod) {
    return NextResponse.json(
      { code: "INVALID_DELIVERY", error: "Выбранный способ получения недоступен." },
      { status: 400 }
    );
  }

  const cleanAddress = input.delivery.address?.trim() || null;
  if (deliveryMethod.requiresAddress && (!cleanAddress || cleanAddress.length < 6)) {
    return NextResponse.json(
      {
        code: "ADDRESS_REQUIRED",
        error: "Для курьерской доставки укажите город, улицу и дом.",
      },
      { status: 400 }
    );
  }

  // Merge duplicate variantIds in payload and validate against authoritative registry + store pricing
  const mergedQuantities = new Map<
    string,
    { quantity: number; expectedUnitPriceRub?: number }
  >();
  for (const item of input.items) {
    const prev = mergedQuantities.get(item.variantId);
    mergedQuantities.set(item.variantId, {
      quantity: (prev?.quantity ?? 0) + item.quantity,
      expectedUnitPriceRub: item.expectedUnitPriceRub ?? prev?.expectedUnitPriceRub,
    });
  }

  const resolvedItems: OrderItemRecord[] = [];
  const priceChanges: {
    variantId: string;
    officialName: string;
    summaryRu: string;
    expectedPriceRub: number;
    currentPriceRub: number;
  }[] = [];

  for (const [variantId, meta] of mergedQuantities.entries()) {
    const resolved = resolveVariantById(variantId);
    if (!resolved) {
      return NextResponse.json(
        {
          code: "INVALID_VARIANT",
          variantId,
          error: `Вариант ${variantId} больше не существует в каталоге.`,
        },
        { status: 400 }
      );
    }

    if (!resolved.pricing.inStock || resolved.pricing.stockCount <= 0) {
      return NextResponse.json(
        {
          code: "OUT_OF_STOCK",
          variantId,
          error: `${resolved.product.officialName} (${resolved.variant.summaryRu}) сейчас нет в наличии. Выберите другой вариант или уберите позицию из корзины.`,
        },
        { status: 409 }
      );
    }

    const allowedQty = Math.min(resolved.pricing.stockCount, resolved.pricing.maxPerOrder);
    if (meta.quantity > allowedQty) {
      return NextResponse.json(
        {
          code: "INSUFFICIENT_STOCK",
          variantId,
          available: allowedQty,
          error: `Для ${resolved.product.officialName} (${resolved.variant.summaryRu}) доступно не более ${allowedQty} шт.`,
        },
        { status: 409 }
      );
    }

    if (
      typeof meta.expectedUnitPriceRub === "number" &&
      meta.expectedUnitPriceRub !== resolved.pricing.priceRub
    ) {
      priceChanges.push({
        variantId,
        officialName: resolved.product.officialName,
        summaryRu: resolved.variant.summaryRu,
        expectedPriceRub: meta.expectedUnitPriceRub,
        currentPriceRub: resolved.pricing.priceRub,
      });
    }

    resolvedItems.push({
      variantId,
      productSlug: resolved.product.slug,
      officialName: resolved.product.officialName,
      summaryRu: resolved.variant.summaryRu,
      finishId: resolved.variant.finishId,
      sku: resolved.variant.sku,
      quantity: meta.quantity,
      unitPriceRub: resolved.pricing.priceRub,
      lineTotalRub: resolved.pricing.priceRub * meta.quantity,
      thumbnailPath: resolved.product.media.studioView(resolved.variant.finishId),
    });
  }

  if (priceChanges.length > 0) {
    return NextResponse.json(
      {
        code: "PRICE_CHANGED",
        error: "Цена одной или нескольких позиций обновилась. Проверьте новую сумму перед подтверждением.",
        priceChanges,
      },
      { status: 409 }
    );
  }

  const subtotalRub = resolvedItems.reduce((sum, item) => sum + item.lineTotalRub, 0);
  const deliveryPriceRub =
    deliveryMethod.freeFromRub !== null && subtotalRub >= deliveryMethod.freeFromRub
      ? 0
      : deliveryMethod.priceRub;
  const totalRub = subtotalRub + deliveryPriceRub;

  const order: OrderRecord = {
    orderNumber: generateOrderNumber(),
    orderToken: generateOrderToken(),
    idempotencyKey: input.idempotencyKey,
    createdAt: new Date().toISOString(),
    orderMode: store.orderMode,
    paymentMode: store.paymentMode,
    status: store.orderMode === "demo" ? "confirmed_demo" : "confirmed_live",
    customer: {
      name: input.customer.name,
      email: input.customer.email,
      phone: input.customer.phone,
    },
    delivery: {
      methodId: deliveryMethod.id,
      methodTitle: deliveryMethod.title,
      address: cleanAddress,
      comment: input.delivery.comment?.trim() || null,
      priceRub: deliveryPriceRub,
    },
    items: resolvedItems,
    subtotalRub,
    totalRub,
    mailStatus: "queued",
    mailMessageId: null,
    mailDetail: null,
  };

  // Persist confirmed order first; mail failure never rolls back a confirmed order
  saveOrder(order);

  const mailResult = await sendOrderConfirmationEmail(order);
  order.mailStatus = mailResult.status;
  order.mailMessageId = mailResult.messageId;
  order.mailDetail = mailResult.detail;
  saveOrder(order);

  return NextResponse.json(
    {
      order,
      deduplicated: false,
    },
    { status: 201 }
  );
}
