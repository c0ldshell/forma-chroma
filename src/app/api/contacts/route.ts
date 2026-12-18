import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStorePublicConfig } from "@/config/store";
import { getProductBySlug, resolveVariantById } from "@/data/catalog-helpers";
import { checkRateLimit, sendContactNoteEmail } from "@/lib/mailer";
import { saveContactSubmission, type ContactSubmissionRecord } from "@/lib/storage";

const ContactSchema = z.object({
  email: z.string().trim().email("Введите корректный адрес электронной почты").max(160),
  message: z
    .string()
    .trim()
    .min(5, "Напишите хотя бы несколько слов")
    .max(3000, "Сообщение слишком длинное (максимум 3000 символов)"),
  productSlug: z.string().max(120).optional().nullable(),
  variantId: z.string().max(120).optional().nullable(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`contacts:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      {
        error: "Слишком много отправок подряд. Текст сохранён — попробуйте через минуту.",
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Некорректный формат запроса. Текст сохранён." },
      { status: 400 }
    );
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Проверьте адрес почты и текст сообщения.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const resolvedVariant = input.variantId ? resolveVariantById(input.variantId) : null;
  const product =
    resolvedVariant?.product ??
    (input.productSlug ? getProductBySlug(input.productSlug) ?? null : null);

  const submissionId = crypto.randomUUID();
  const mailResult = await sendContactNoteEmail({
    submissionId,
    visitorEmail: input.email,
    message: input.message,
    productName: product?.officialName ?? null,
    variantSummary: resolvedVariant?.variant.summaryRu ?? null,
    productSlug: product?.slug ?? null,
  });

  const record: ContactSubmissionRecord = {
    id: submissionId,
    createdAt: new Date().toISOString(),
    replyToEmail: input.email,
    message: input.message,
    attachedProductSlug: product?.slug ?? null,
    attachedVariantId: resolvedVariant?.variant.variantId ?? null,
    attachedSummaryRu: resolvedVariant?.variant.summaryRu ?? null,
    mailStatus: mailResult.status,
    mailMessageId: mailResult.messageId,
    mailDetail: mailResult.detail,
  };
  saveContactSubmission(record);

  const store = getStorePublicConfig();

  if (mailResult.status === "accepted_by_provider") {
    return NextResponse.json(
      {
        ok: true,
        submissionId,
        mailStatus: mailResult.status,
        messageId: mailResult.messageId,
        statusText:
          "Записка принята почтовым сервером и отправлена в forma. Ответ придёт на указанный вами адрес.",
      },
      { status: 201 }
    );
  }

  if (mailResult.status === "unconfigured") {
    return NextResponse.json(
      {
        ok: false,
        submissionId,
        mailStatus: mailResult.status,
        fallbackEmail: store.email,
        error: `Серверный SMTP-транспорт пока не настроен. Текст сохранён в форме — вы можете написать напрямую на ${store.email}.`,
      },
      { status: 503 }
    );
  }

  if (mailResult.status === "blocked_by_allowlist") {
    return NextResponse.json(
      {
        ok: false,
        submissionId,
        mailStatus: mailResult.status,
        fallbackEmail: store.email,
        error:
          "Отправка ограничена списком тестовых адресов (MAIL_TEST_ALLOWLIST). Текст сохранён.",
      },
      { status: 403 }
    );
  }

  return NextResponse.json(
    {
      ok: false,
      submissionId,
      mailStatus: mailResult.status,
      fallbackEmail: store.email,
      error: `Письмо не ушло. Текст сохранён. Попробуйте ещё раз или напишите напрямую на ${store.email}.`,
    },
    { status: 502 }
  );
}
