"use client";

import React, { useState } from "react";

interface AttachedProductContext {
  slug: string;
  officialName: string;
  variantId?: string;
  summaryRu?: string;
  thumbnailPath: string;
}

interface ContactNoteFormProps {
  fallbackEmail: string;
  initialAttachment?: AttachedProductContext | null;
}

/**
 * «Записка в магазин» — open paper note with two required fields («Ваш email» & «Сообщение»).
 * Optional removable product photo + variant line when opened from a product page.
 * Folds into an envelope in ~500 ms upon server acceptance; preserves text on any error.
 */
export function ContactNoteForm({
  fallbackEmail,
  initialAttachment = null,
}: ContactNoteFormProps) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [attachment, setAttachment] = useState<AttachedProductContext | null>(
    initialAttachment
  );
  const [status, setStatus] = useState<
    "idle" | "submitting" | "folding" | "sent" | "error"
  >("idle");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [messageId, setMessageId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setFeedback(null);

    try {
      const res = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          message,
          productSlug: attachment?.slug ?? null,
          variantId: attachment?.variantId ?? null,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setStatus("error");
        setFeedback(
          data.error ??
            `Письмо не ушло. Текст сохранён. Попробуйте ещё раз или напишите на ${fallbackEmail}.`
        );
        return;
      }

      // Server accepted -> fold open note into envelope (~480 ms) and show confirmation line
      setMessageId(data.messageId ?? null);
      setFeedback(
        data.statusText ??
          "Записка принята почтовым сервером и отправлена в forma."
      );
      setStatus("folding");
      window.setTimeout(() => {
        setStatus("sent");
        setMessage("");
      }, 480);
    } catch {
      setStatus("error");
      setFeedback(
        `Письмо не ушло из-за ошибки сети. Текст сохранён. Попробуйте ещё раз или напишите на ${fallbackEmail}.`
      );
    }
  };

  if (status === "sent") {
    return (
      <div
        role="status"
        data-testid="contact-note-sent"
        className="rounded-2xl border border-[#E5D5DA] bg-[#FCF9FA] p-7 shadow-sm"
      >
        <div className="h-1 w-14 bg-[#6E1329]" aria-hidden="true" />
        <p className="mt-4 text-base font-semibold text-[#111215]">
          Записка отправлена
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[#424650]">{feedback}</p>
        {messageId && (
          <p className="mt-2 font-mono text-[11px] text-[#6B707C]">
            ID письма: {messageId}
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setFeedback(null);
          }}
          className="mt-5 rounded-full border border-[#D4D7DF] bg-white px-5 py-2 text-xs font-semibold text-[#111215] hover:bg-[#F3F4F6]"
        >
          Написать ещё одну записку
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      data-testid="contact-note-form"
      className={`relative overflow-hidden rounded-2xl border border-[#E2E4E9] bg-white p-6 shadow-[0_14px_40px_rgba(17,18,21,0.06)] sm:p-8 ${
        status === "folding" ? "animate-note-fold" : ""
      }`}
    >
      {/* Signature burgundy paper top rule */}
      <div className="absolute inset-x-0 top-0 h-[3px] bg-[#6E1329]" aria-hidden="true" />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold tracking-[-0.02em] text-[#111215]">
            Записка в магазин
          </h3>
          <p className="mt-1 text-xs text-[#565A64]">
            Без регистрации и выбора темы — ответ придёт на вашу почту.
          </p>
        </div>

        {/* Optional attached product snippet in corner (removable) */}
        {attachment && (
          <div className="flex items-center gap-3 rounded-xl border border-[#ECEEF2] bg-[#FAFAFB] p-2 pr-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={attachment.thumbnailPath}
              alt={attachment.officialName}
              className="h-11 w-11 rounded-lg bg-[#1C1E23] object-cover"
            />
            <div className="min-w-0">
              <div className="max-w-[170px] truncate text-xs font-semibold text-[#111215]">
                {attachment.officialName}
              </div>
              {attachment.summaryRu && (
                <div className="max-w-[170px] truncate text-[11px] text-[#565A64]">
                  {attachment.summaryRu}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setAttachment(null)}
              aria-label="Убрать прикреплённый товар из записки"
              className="text-xs font-medium text-[#6B707C] hover:text-[#111215]"
            >
              Убрать
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="note-email"
            className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#4E525C]"
          >
            Ваш email
          </label>
          <input
            id="note-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="mt-2 w-full border-b border-[#D5D8E0] bg-transparent py-2.5 text-sm text-[#111215] outline-none transition focus:border-[#6E1329]"
          />
        </div>

        <div>
          <label
            htmlFor="note-message"
            className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#4E525C]"
          >
            Сообщение
          </label>
          <textarea
            id="note-message"
            name="message"
            required
            minLength={5}
            maxLength={3000}
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Спросите о наличии, комплектации, раскладке или доставке"
            className="mt-2 w-full resize-y rounded-xl border border-[#DCDFE5] bg-[#FAFAFB] p-3.5 text-sm leading-relaxed text-[#111215] outline-none transition focus:border-[#6E1329] focus:bg-white"
          />
        </div>
      </div>

      {status === "error" && feedback && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-[#E6C2CB] bg-[#FDF5F7] px-4 py-3 text-xs leading-relaxed text-[#6E1329]"
        >
          {feedback}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <button
          type="submit"
          disabled={status === "submitting" || status === "folding"}
          className="rounded-full bg-[#111215] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#6E1329] disabled:opacity-55"
        >
          {status === "submitting" ? "Отправляем..." : "Отправить"}
        </button>

        <a
          href={`mailto:${fallbackEmail}`}
          className="text-xs text-[#565A64] underline-offset-4 hover:text-[#111215] hover:underline"
        >
          Написать на {fallbackEmail}
        </a>
      </div>
    </form>
  );
}
