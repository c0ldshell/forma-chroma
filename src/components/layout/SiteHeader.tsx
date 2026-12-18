"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/context/StoreProvider";
import { CATEGORIES } from "@/data/registry";
import {
  buildProductUrl,
  getMinProductPrice,
  searchProducts,
} from "@/data/catalog-helpers";
import { formatRubFrom } from "@/lib/format";

interface SiteHeaderProps {
  /** Transparent overlay mode for the CHROMA Hero studio; light surface on other pages */
  variant?: "hero" | "light";
}

export function SiteHeader({ variant = "light" }: SiteHeaderProps) {
  const router = useRouter();
  const { totalCount, setDrawerOpen, flyEvent, reducedMotion, setManualReducedMotion } =
    useStore();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const bagBtnRef = useRef<HTMLButtonElement | null>(null);

  const isHero = variant === "hero";

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const searchResults = searchQuery.trim()
    ? searchProducts(searchQuery).slice(0, 6)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    router.push(q ? `/catalog?q=${encodeURIComponent(q)}` : "/catalog");
  };

  return (
    <>
      <header
        className={
          isHero
            ? "absolute inset-x-0 top-0 z-30 w-full px-[3vw] py-5 text-white"
            : "sticky top-0 z-30 w-full border-b border-[#E8E9ED] bg-white/95 px-[3vw] py-4 text-[#111215] backdrop-blur-md"
        }
      >
        <div className="mx-auto flex w-full items-center justify-between gap-4">
          {/* Left: small tight lowercase wordmark `forma` matching reference weight */}
          <Link
            href="/"
            className="shrink-0 text-[22px] font-extrabold leading-none tracking-[-0.05em] transition-opacity hover:opacity-80"
          >
            forma
          </Link>

          {/* Center: Navigation OR inline Search input replacing navigation */}
          {searchOpen ? (
            <form
              onSubmit={handleSearchSubmit}
              className="relative flex max-w-xl flex-1 items-center gap-3"
              role="search"
              aria-label="Поиск по каталогу forma"
            >
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Найти iPhone 18 Pro, M5, MagSafe..."
                className={`w-full rounded-full px-4 py-2 text-sm outline-none transition ${
                  isHero
                    ? "bg-white/15 text-white placeholder:text-white/65 focus:bg-white/22"
                    : "bg-[#F3F4F6] text-[#111215] placeholder:text-[#6B707C] focus:bg-[#ECEEF2]"
                }`}
              />
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery("");
                }}
                className="shrink-0 text-xs font-medium opacity-80 hover:opacity-100"
              >
                Закрыть
              </button>

              {searchQuery.trim().length > 0 && (
                <div className="absolute inset-x-0 top-full mt-2 overflow-hidden rounded-2xl border border-[#E5E6EA] bg-white text-[#111215] shadow-2xl">
                  {searchResults.length > 0 ? (
                    <ul className="divide-y divide-[#F0F1F4]">
                      {searchResults.map((p) => (
                        <li key={p.slug}>
                          <Link
                            href={buildProductUrl(p.slug, {
                              finishId: p.defaultFinishId,
                            })}
                            onClick={() => {
                              setSearchOpen(false);
                              setSearchQuery("");
                            }}
                            className="flex items-center justify-between gap-4 px-4 py-3 text-sm transition hover:bg-[#F7F7F9]"
                          >
                            <div className="flex items-center gap-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={p.media.studioView(p.defaultFinishId)}
                                alt=""
                                className="h-10 w-12 rounded-md object-cover"
                              />
                              <div>
                                <div className="font-semibold">{p.officialName}</div>
                                <div className="text-xs text-[#565A64]">
                                  {p.compareMetrics.chip}
                                </div>
                              </div>
                            </div>
                            <span className="tabular-nums text-xs font-medium text-[#111215]">
                              {formatRubFrom(getMinProductPrice(p))}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="px-4 py-4 text-sm text-[#565A64]">
                      По запросу «{searchQuery}» ничего не найдено. Попробуйте «iPhone», «M5» или «Watch».
                    </div>
                  )}
                </div>
              )}
            </form>
          ) : (
            <nav
              aria-label="Основная навигация"
              className="hidden items-center gap-7 text-[15px] font-normal md:flex"
            >
              <Link
                href="/catalog"
                className="transition-opacity hover:opacity-70"
              >
                Каталог
              </Link>
              {CATEGORIES.filter((c) => c.id !== "accessories").map((cat) => (
                <Link
                  key={cat.id}
                  href={`/catalog?category=${cat.id}`}
                  className="transition-opacity hover:opacity-70"
                >
                  {cat.navLabel}
                </Link>
              ))}
            </nav>
          )}

          {/* Right: Mobile menu button + thin Search & Bag icons */}
          <div className="flex shrink-0 items-center gap-4">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="text-sm font-medium md:hidden"
              aria-label="Открыть меню каталога"
            >
              Меню
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label={searchOpen ? "Закрыть поиск" : "Поиск по каталогу"}
              aria-expanded={searchOpen}
              className="flex h-9 w-9 items-center justify-center rounded-full transition-opacity hover:opacity-70"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <line x1="20" y1="20" x2="16.2" y2="16.2" />
              </svg>
            </button>

            <button
              ref={bagBtnRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={`Корзина, товаров: ${totalCount}`}
              data-testid="header-bag-button"
              className="relative flex h-9 w-9 items-center justify-center rounded-full transition-opacity hover:opacity-70"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 8h12l1 12H5L6 8Z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
              {totalCount > 0 && (
                <span
                  data-testid="bag-counter"
                  className={`tabular-nums absolute -right-1 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none ${
                    isHero
                      ? "bg-white text-[#140409]"
                      : "bg-[#6E1329] text-white"
                  }`}
                >
                  {totalCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation overlay */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Меню каталога forma"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#14070B] px-6 py-6 text-white"
        >
          <div>
            <div className="flex items-center justify-between">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="text-2xl font-extrabold tracking-[-0.05em]"
              >
                forma
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-full bg-white/12 px-4 py-2 text-sm font-medium text-white"
              >
                Закрыть
              </button>
            </div>

            <nav className="mt-10 flex flex-col gap-5 text-2xl font-semibold tracking-[-0.03em]">
              <Link href="/catalog" onClick={() => setMobileMenuOpen(false)}>
                Весь каталог
              </Link>
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/catalog?category=${cat.id}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {cat.label}
                </Link>
              ))}
              <div className="my-2 h-px bg-white/15" />
              <Link
                href="/contacts"
                onClick={() => setMobileMenuOpen(false)}
                className="text-lg font-normal text-white/85"
              >
                Контакты и записка в магазин
              </Link>
              <Link
                href="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="text-lg font-normal text-white/85"
              >
                Корзина ({totalCount})
              </Link>
            </nav>
          </div>

          <div className="flex items-center justify-between border-t border-white/15 pt-4 text-xs text-white/70">
            <span>Независимый магазин техники Apple</span>
            <button
              type="button"
              onClick={() => setManualReducedMotion(!reducedMotion)}
              className="underline underline-offset-4"
            >
              {reducedMotion ? "Включить движение" : "Уменьшить движение"}
            </button>
          </div>
        </div>
      )}

      {/* Fly-to-bag mini product copy */}
      {flyEvent && !reducedMotion && (
        <div
          aria-hidden="true"
          style={{
            left: `${flyEvent.fromX}px`,
            top: `${flyEvent.fromY}px`,
          }}
          className="pointer-events-none fixed z-50 h-14 w-14 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl border border-white/40 shadow-2xl transition-all duration-500 ease-out"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={flyEvent.thumbnail}
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
      )}
    </>
  );
}
