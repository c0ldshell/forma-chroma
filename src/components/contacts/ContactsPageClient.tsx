"use client";

import React, { useState } from "react";
import type { StorePublicConfig } from "@/config/store";
import { ContactNoteForm } from "./ContactNoteForm";

interface ContactsPageClientProps {
  storeConfig: StorePublicConfig;
}

export function ContactsPageClient({ storeConfig }: ContactsPageClientProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(storeConfig.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-[3vw] py-14 lg:py-20">
      <div className="grid items-start gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6E1329]">
            Контакты forma
          </p>
          <h1 className="mt-2 text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-5xl">
            Связаться с магазином
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#565A64]">
            Все прямые контакты доступны сразу, без заполнения формы. Если
            удобнее написать прямо здесь — оставьте короткую записку справа.
          </p>

          <dl className="mt-8 space-y-6 border-t border-[#E5E6EA] pt-6 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6B707C]">
                Электронная почта
              </dt>
              <dd className="mt-1.5 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${storeConfig.email}`}
                  className="text-lg font-bold text-[#111215] hover:text-[#6E1329]"
                >
                  {storeConfig.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="rounded-full border border-[#DCDFE5] px-3 py-1 text-xs font-semibold text-[#2A2D34] hover:bg-[#F3F4F6]"
                >
                  {copied ? "Скопировано" : "Копировать"}
                </button>
              </dd>
            </div>

            {storeConfig.phone && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6B707C]">
                  Телефон
                </dt>
                <dd className="mt-1.5">
                  <a
                    href={`tel:${storeConfig.phone.replace(/[^\d+]/g, "")}`}
                    className="text-lg font-bold text-[#111215] hover:text-[#6E1329]"
                  >
                    {storeConfig.phone}
                  </a>
                </dd>
              </div>
            )}

            {storeConfig.address && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6B707C]">
                  Адрес самовывоза
                </dt>
                <dd className="mt-1.5 text-[#111215]">{storeConfig.address}</dd>
              </div>
            )}

            {storeConfig.hours && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6B707C]">
                  Часы работы
                </dt>
                <dd className="mt-1.5 text-[#111215]">{storeConfig.hours}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="lg:col-span-7">
          <ContactNoteForm fallbackEmail={storeConfig.email} />
        </div>
      </div>
    </div>
  );
}
