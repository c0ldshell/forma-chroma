"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreProvider";
import { HERO_SCENES } from "@/data/registry";
import { buildProductUrl, getFinish, getMinFinishPrice } from "@/data/catalog-helpers";
import { formatRub, formatRubFrom } from "@/lib/format";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { WhipPanGhostStage } from "@/components/motion/WhipPanGhostStage";

const AUTOPLAY_DURATION_MS = 8000;

export function ChromaHero() {
  const { heroState, setHeroState, reducedMotion } = useStore();

  const [hoveredControls, setHoveredControls] = useState(false);
  const [inViewport, setInViewport] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const [panDir, setPanDir] = useState<1 | -1>(1);
  const [panIntensity, setPanIntensity] = useState<"whip" | "gentle">("whip");
  const [hoveredFinishLabel, setHoveredFinishLabel] = useState<string | null>(null);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const progressStartRef = useRef<number>(Date.now());
  const elapsedBeforePauseRef = useRef<number>(0);

  const sceneIndex = Math.max(0, Math.min(HERO_SCENES.length - 1, heroState.sceneIndex));
  const currentScene = HERO_SCENES[sceneIndex];
  const product = currentScene.product;
  const activeFinishId =
    heroState.finishBySlug[product.slug] ?? product.defaultFinishId;
  const finish = getFinish(product, activeFinishId);
  const palette = finish.palette;
  const priceInfo = getMinFinishPrice(product, finish.id);

  // Detect mobile viewport for dedicated portrait hero cutout
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Stop autoplay outside viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setInViewport(Boolean(entry && entry.isIntersecting));
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Stop autoplay in hidden tabs
  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Preload next scene's hero cutout cleanly after active scene
  useEffect(() => {
    const nextIdx = (sceneIndex + 1) % HERO_SCENES.length;
    const nextProduct = HERO_SCENES[nextIdx].product;
    const nextFinishId =
      heroState.finishBySlug[nextProduct.slug] ?? nextProduct.defaultFinishId;
    const img = new Image();
    img.src = isMobileViewport
      ? nextProduct.media.heroCutoutMobile(nextFinishId)
      : nextProduct.media.heroCutoutDesktop(nextFinishId);
  }, [sceneIndex, heroState.finishBySlug, isMobileViewport]);

  const isManuallyPaused = heroState.manuallyPaused || reducedMotion;
  const autoplayRunning =
    !isManuallyPaused && !hoveredControls && inViewport && tabVisible;

  // Autoplay 8-second gentle timer
  useEffect(() => {
    if (!autoplayRunning) {
      return;
    }

    progressStartRef.current = Date.now() - elapsedBeforePauseRef.current;
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - progressStartRef.current;
      elapsedBeforePauseRef.current = elapsed;
      if (elapsed >= AUTOPLAY_DURATION_MS) {
        elapsedBeforePauseRef.current = 0;
        progressStartRef.current = Date.now();
        setProgress(0);
        setPanDir(1);
        setPanIntensity("gentle");
        setHeroState((prev) => ({
          ...prev,
          sceneIndex: (prev.sceneIndex + 1) % HERO_SCENES.length,
        }));
      } else {
        setProgress(elapsed / AUTOPLAY_DURATION_MS);
      }
    }, 60);

    return () => window.clearInterval(timer);
  }, [autoplayRunning, setHeroState]);

  const selectSceneManual = useCallback(
    (nextIndex: number) => {
      if (nextIndex === sceneIndex) {
        setHeroState((prev) => ({ ...prev, manuallyPaused: true }));
        return;
      }
      elapsedBeforePauseRef.current = 0;
      setProgress(0);
      setPanDir(nextIndex > sceneIndex ? 1 : -1);
      setPanIntensity("whip");
      setHeroState((prev) => ({
        ...prev,
        sceneIndex: nextIndex,
        manuallyPaused: true,
      }));
    },
    [sceneIndex, setHeroState]
  );

  const selectFinishManual = useCallback(
    (nextFinishId: string) => {
      if (nextFinishId === finish.id) return;
      const curIdx = product.finishes.findIndex((f) => f.id === finish.id);
      const nextIdx = product.finishes.findIndex((f) => f.id === nextFinishId);
      elapsedBeforePauseRef.current = 0;
      setProgress(0);
      setPanDir(nextIdx >= curIdx ? 1 : -1);
      setPanIntensity("whip");
      setHeroState((prev) => ({
        ...prev,
        manuallyPaused: true,
        finishBySlug: {
          ...prev.finishBySlug,
          [product.slug]: nextFinishId,
        },
      }));
    },
    [finish.id, product.finishes, product.slug, setHeroState]
  );

  const togglePause = () => {
    if (reducedMotion) return;
    setHeroState((prev) => {
      const nextPaused = !prev.manuallyPaused;
      if (!nextPaused) {
        elapsedBeforePauseRef.current = 0;
        setProgress(0);
      }
      return {
        ...prev,
        manuallyPaused: nextPaused,
      };
    });
  };

  // Horizontal swipe ONLY (vertical scroll is 100% native and never intercepted!)
  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    // Only react to deliberate horizontal swipes
    if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      const nextIdx =
        dx < 0
          ? (sceneIndex + 1) % HERO_SCENES.length
          : (sceneIndex - 1 + HERO_SCENES.length) % HERO_SCENES.length;
      setPanDir(dx < 0 ? 1 : -1);
      setPanIntensity("whip");
      elapsedBeforePauseRef.current = 0;
      setProgress(0);
      setHeroState((prev) => ({
        ...prev,
        sceneIndex: nextIdx,
        manuallyPaused: true,
      }));
    }
  };

  const heroCutoutSrc = isMobileViewport
    ? product.media.heroCutoutMobile(finish.id)
    : product.media.heroCutoutDesktop(finish.id);

  // Word font size tuned so "iPhone" spans edge-to-edge (~10% top to ~51% bottom on 1586x992)
  const wordLength = currentScene.category.heroWord.length;
  const wordSizeClass =
    wordLength <= 4
      ? "text-[34vw] sm:text-[31vw] lg:text-[29vw]"
      : wordLength <= 6
      ? "text-[26vw] sm:text-[26.5vw] lg:text-[26.8vw]"
      : "text-[21vw] sm:text-[21.5vw] lg:text-[21.5vw]";

  return (
    <section
      ref={sectionRef}
      data-testid="chroma-hero"
      data-active-slug={product.slug}
      data-active-finish={finish.id}
      data-paused={isManuallyPaused ? "true" : "false"}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onFocusCapture={(e) => {
        // Keyboard focus inside hero controls stops autoplay cleanly without stealing focus
        if (e.target instanceof HTMLElement && e.target.closest("[data-hero-controls]")) {
          if (!heroState.manuallyPaused) {
            setHeroState((prev) => ({ ...prev, manuallyPaused: true }));
          }
        }
      }}
      style={{
        background: `radial-gradient(ellipse 84% 78% at 52% 44%, ${palette.bgGlow} 0%, ${palette.bgMid} 48%, ${palette.bgDeep} 100%)`,
        color: palette.fgText,
      }}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden transition-[background] duration-700"
    >
      {/* Subtle studio ambient rim reflection matching active material */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle at 28% 36%, ${palette.rimHighlight}24 0%, transparent 56%)`,
        }}
        className="pointer-events-none absolute inset-0 z-0 transition-all duration-700"
      />

      {/* Full-bleed header (no white strip or divider below) */}
      <SiteHeader variant="hero" />

      {/* Giant near-white live HTML category wordmark BEHIND the device (top ~10%, bottom ~51%) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[3vw] top-[8%] z-10 flex justify-center md:top-[9.5%]"
      >
        <span
          style={{ color: palette.wordColor }}
          className={`chroma-hero-word block w-full text-center transition-colors duration-500 ${wordSizeClass}`}
        >
          {currentScene.category.heroWord}
        </span>
      </div>

      {/* Foreground transparent hardware stage (z-20) — physically occludes the giant live HTML text! */}
      <div className="pointer-events-none absolute inset-0 z-20 flex items-end justify-center md:block">
        <WhipPanGhostStage
          src={heroCutoutSrc}
          alt={`${product.officialName} в цвете ${finish.name}`}
          direction={panDir}
          intensity={panIntensity}
          fit="cover"
          enableParallax
          priority
          className="h-full w-full"
          imgClassName="translate-y-[8%] scale-[0.94] object-bottom md:translate-y-0 md:scale-100 md:object-center"
        />
      </div>

      {/* Subtle mobile-only bottom legibility scrim so controls stay crisp over hardware */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-25 h-[44%] bg-gradient-to-t from-black/55 via-black/22 to-transparent md:hidden"
      />

      {/* Spacer for top header on narrow/short screens so content can grow naturally without overlap */}
      <div className="h-[54svh] min-h-[300px] md:h-[66svh]" aria-hidden="true" />

      {/* Bottom Interactive Studio Controls (z-30, never blurred during whip-pan) */}
      <div
        data-hero-controls
        onMouseEnter={() => setHoveredControls(true)}
        onMouseLeave={() => setHoveredControls(false)}
        className="relative z-30 mx-auto w-full px-[3vw] pb-6 pt-4 md:pb-8"
      >
        <div className="grid grid-cols-1 items-end gap-5 md:grid-cols-12">
          {/* Bottom-left: Semantic H1 model name + exact/starting price + white oval "Выбрать" button (NO ARROW) */}
          <div className="md:col-span-4">
            <h1 className="text-[28px] font-bold leading-[1.08] tracking-[-0.03em] sm:text-[34px] lg:text-[38px]">
              {product.shortName}
            </h1>
            <p
              style={{ color: palette.fgMuted }}
              className="tabular-nums mt-1.5 text-[21px] font-medium leading-tight tracking-[-0.02em] sm:text-[25px]"
            >
              {priceInfo.isExact
                ? formatRub(priceInfo.minPrice)
                : formatRubFrom(priceInfo.minPrice)}
            </p>
            <div className="mt-4 flex items-center gap-3">
              <Link
                href={buildProductUrl(product.slug, { finishId: finish.id })}
                data-testid="hero-choose-cta"
                style={{
                  backgroundColor: palette.ctaBg,
                  color: palette.ctaText,
                }}
                className="inline-flex items-center justify-center rounded-full px-7 py-3 text-[15px] font-semibold tracking-[-0.01em] shadow-sm transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
              >
                Выбрать
              </Link>
            </div>
          </div>

          {/* Bottom-center: 6 thin category segments + compact Pause/Continue button */}
          <div className="order-3 flex flex-col items-stretch gap-2.5 md:order-2 md:col-span-5 md:items-center">
            <div
              role="group"
              aria-label="Сцены категорий витрины"
              className="grid w-full max-w-[520px] grid-cols-6 gap-2"
            >
              {HERO_SCENES.map((scene, idx) => {
                const isActive = idx === sceneIndex;
                const fillPercent = isActive
                  ? isManuallyPaused
                    ? 100
                    : Math.round(progress * 100)
                  : idx < sceneIndex && !isManuallyPaused
                  ? 100
                  : 0;
                return (
                  <button
                    key={scene.category.id}
                    type="button"
                    onClick={() => selectSceneManual(idx)}
                    aria-label={`Показать сцену: ${scene.category.label}`}
                    aria-current={isActive ? "true" : undefined}
                    data-testid={`hero-segment-${scene.category.id}`}
                    className="group flex flex-col items-start gap-1.5 py-2 text-left"
                  >
                    <span className="relative block h-[2.5px] w-full overflow-hidden rounded-full bg-white/28">
                      <span
                        style={{
                          width: `${fillPercent}%`,
                        }}
                        className="block h-full rounded-full bg-white transition-[width] duration-75"
                      />
                    </span>
                    <span
                      className={`hidden truncate text-[11px] font-medium transition-opacity lg:block ${
                        isActive
                          ? "opacity-100"
                          : "opacity-55 group-hover:opacity-90"
                      }`}
                    >
                      {scene.category.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between md:justify-center">
              <button
                type="button"
                onClick={togglePause}
                disabled={reducedMotion}
                data-testid="hero-pause-toggle"
                className="rounded-full bg-white/12 px-3.5 py-1 text-[11px] font-medium text-white/90 transition hover:bg-white/22 disabled:opacity-60"
              >
                {reducedMotion
                  ? "Ручной режим"
                  : isManuallyPaused
                  ? "Продолжить"
                  : "Пауза"}
              </button>
            </div>
          </div>

          {/* Bottom-right: Real finish swatches with active ring + accessible color label */}
          <div className="order-2 flex flex-col items-start gap-2 md:order-3 md:col-span-3 md:items-end">
            <div className="min-h-[18px] text-xs font-medium text-white/85">
              {hoveredFinishLabel ?? `${finish.name} · ${finish.nameRu}`}
            </div>
            <div
              role="radiogroup"
              aria-label={`Цвет корпуса ${product.shortName}`}
              className="flex flex-wrap items-center gap-3"
            >
              {product.finishes.map((f) => {
                const selected = f.id === finish.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={`${f.name} (${f.nameRu})`}
                    data-testid={`hero-swatch-${f.id}`}
                    onClick={() => selectFinishManual(f.id)}
                    onMouseEnter={() =>
                      setHoveredFinishLabel(`${f.name} · ${f.nameRu}`)
                    }
                    onMouseLeave={() => setHoveredFinishLabel(null)}
                    onFocus={() =>
                      setHoveredFinishLabel(`${f.name} · ${f.nameRu}`)
                    }
                    onBlur={() => setHoveredFinishLabel(null)}
                    className={`relative flex h-9 w-9 items-center justify-center rounded-full transition-transform duration-200 ${
                      selected ? "scale-105" : "hover:scale-105"
                    }`}
                  >
                    <span
                      style={{
                        borderColor: selected ? "#FFFFFF" : "rgba(255,255,255,0.28)",
                      }}
                      className={`absolute inset-0 rounded-full border-2 transition-colors duration-300`}
                    />
                    <span
                      style={{
                        background: `radial-gradient(circle at 32% 28%, ${f.swatchRingHex}88 0%, ${f.swatchHex} 58%, #09090B 145%)`,
                      }}
                      className="block h-6 w-6 rounded-full shadow-inner"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
