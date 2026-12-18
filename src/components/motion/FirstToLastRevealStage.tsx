"use client";

import React, { useEffect, useRef, useState } from "react";
import { useStore } from "@/context/StoreProvider";
import type { ProductFinish, ProductRecord } from "@/data/types";
import { WhipPanGhostStage } from "./WhipPanGhostStage";

type AngleKey = "studio" | "macro" | "profile" | "front";

const ANGLE_OPTIONS: { key: AngleKey; label: string }[] = [
  { key: "studio", label: "Общий вид" },
  { key: "macro", label: "Макро детали" },
  { key: "profile", label: "Профиль" },
  { key: "front", label: "Лицевая сторона" },
];

interface FirstToLastRevealStageProps {
  product: ProductRecord;
  finish: ProductFinish;
  finishDirection: 1 | -1;
}

/**
 * First-to-Last Frame Video Reveal with synchronized last-frame handoff
 * into the interactive multi-angle Whip-Pan Ghost-Smear viewer + tap-origin macro.
 */
export function FirstToLastRevealStage({
  product,
  finish,
  finishDirection,
}: FirstToLastRevealStageProps) {
  const { reducedMotion } = useStore();
  const isDefaultFinish = finish.id === product.defaultFinishId;

  const [phase, setPhase] = useState<"video" | "interactive">(
    reducedMotion || !isDefaultFinish ? "interactive" : "video"
  );
  const [videoFailed, setVideoFailed] = useState(false);
  const [angle, setAngle] = useState<AngleKey>("studio");
  const [panDirection, setPanDirection] = useState<1 | -1>(finishDirection);
  const [macroModal, setMacroModal] = useState<{
    open: boolean;
    originX: number;
    originY: number;
  }>({ open: false, originX: 50, originY: 50 });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  // If user switches finish away from default during reveal, immediately switch to interactive Whip-Pan
  useEffect(() => {
    setPanDirection(finishDirection);
    if (!isDefaultFinish && phase === "video") {
      setPhase("interactive");
    }
  }, [finish.id, finishDirection, isDefaultFinish, phase]);

  // Respect reduced motion immediately
  useEffect(() => {
    if (reducedMotion && phase === "video") {
      setPhase("interactive");
    }
  }, [reducedMotion, phase]);

  // Preload last-frame studio image so the video -> interactive handoff has zero flash or jump
  const studioImgUrl = product.media.studioView(finish.id);
  useEffect(() => {
    const img = new Image();
    img.src = studioImgUrl;
  }, [studioImgUrl]);

  const currentImageSrc = (() => {
    switch (angle) {
      case "macro":
        return product.media.macroImage(finish.id);
      case "profile":
        return product.media.profileView(finish.id);
      case "front":
        return product.media.frontView(finish.id);
      case "studio":
      default:
        return product.media.studioView(finish.id);
    }
  })();

  const handleSelectAngle = (nextAngle: AngleKey) => {
    const curIdx = ANGLE_OPTIONS.findIndex((a) => a.key === angle);
    const nextIdx = ANGLE_OPTIONS.findIndex((a) => a.key === nextAngle);
    setPanDirection(nextIdx >= curIdx ? 1 : -1);
    setPhase("interactive");
    setAngle(nextAngle);
  };

  const handleReplayVideo = () => {
    if (reducedMotion) return;
    setVideoFailed(false);
    setAngle("studio");
    setPhase("video");
    requestAnimationFrame(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {
          setVideoFailed(true);
          setPhase("interactive");
        });
      }
    });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 42) return;
    const idx = ANGLE_OPTIONS.findIndex((a) => a.key === angle);
    const nextIdx =
      dx < 0
        ? (idx + 1) % ANGLE_OPTIONS.length
        : (idx - 1 + ANGLE_OPTIONS.length) % ANGLE_OPTIONS.length;
    setPanDirection(dx < 0 ? 1 : -1);
    setPhase("interactive");
    setAngle(ANGLE_OPTIONS[nextIdx].key);
  };

  return (
    <div className="flex flex-col gap-4">
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{
          background: `radial-gradient(circle at 52% 44%, ${finish.palette.bgGlow} 0%, ${finish.palette.bgMid} 48%, ${finish.palette.bgDeep} 100%)`,
        }}
        className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl transition-colors duration-500"
      >
        {/* Resting / interactive Whip-Pan stage (always mounted beneath video for seamless last-frame handoff) */}
        <WhipPanGhostStage
          src={currentImageSrc}
          alt={`${product.officialName} — ${finish.name}, ${
            ANGLE_OPTIONS.find((a) => a.key === angle)?.label ?? "Общий вид"
          }`}
          direction={panDirection}
          intensity="whip"
          fit="cover"
          enableParallax
          priority
          onStageClick={(origin) =>
            setMacroModal({
              open: true,
              originX: origin.xPercent,
              originY: origin.yPercent,
            })
          }
          className="h-full w-full"
        />

        {/* Real First-to-Last Frame MP4 Video Reveal layer */}
        {phase === "video" && !videoFailed && !reducedMotion && isDefaultFinish && (
          <video
            ref={videoRef}
            src={product.media.revealVideoPath}
            poster={product.media.firstFramePoster}
            autoPlay
            muted
            playsInline
            preload="auto"
            onEnded={() => setPhase("interactive")}
            onError={() => {
              setVideoFailed(true);
              setPhase("interactive");
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        {/* Quiet corner caption & replay control (no decorative arrows) */}
        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between gap-3">
          <span className="rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-sm">
            {phase === "video"
              ? "Пролёт камеры"
              : `${finish.name} · ${
                  ANGLE_OPTIONS.find((a) => a.key === angle)?.label
                }`}
          </span>

          {!reducedMotion && isDefaultFinish && phase === "interactive" && (
            <button
              type="button"
              onClick={handleReplayVideo}
              className="pointer-events-auto rounded-full bg-black/45 px-3 py-1 text-xs font-medium text-white transition hover:bg-black/65"
            >
              Повторить пролёт
            </button>
          )}
        </div>
      </div>

      {/* Direct angle controls — text labels only, no arrows */}
      <div
        role="tablist"
        aria-label="Ракурсы устройства"
        className="flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex flex-wrap gap-1.5">
          {ANGLE_OPTIONS.map((opt) => {
            const active = phase === "interactive" && angle === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectAngle(opt.key)}
                className={`rounded-full px-3.5 py-2 text-xs font-medium transition ${
                  active
                    ? "bg-[#111215] text-white"
                    : "bg-[#F3F4F6] text-[#2A2D34] hover:bg-[#E7E9EE]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setMacroModal({ open: true, originX: 50, originY: 50 })}
          className="text-xs font-medium text-[#565A64] underline-offset-4 transition hover:text-[#111215] hover:underline"
        >
          Открыть крупнее
        </button>
      </div>

      {/* Tap-origin Macro Lightbox */}
      {macroModal.open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Крупный план ${product.officialName}`}
          onClick={() => setMacroModal((m) => ({ ...m, open: false }))}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              transformOrigin: `${macroModal.originX}% ${macroModal.originY}%`,
              background: `radial-gradient(circle at 50% 45%, ${finish.palette.bgGlow} 0%, ${finish.palette.bgDeep} 100%)`,
            }}
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl shadow-2xl"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.media.macroImage(finish.id)}
              alt={`Макро ${product.officialName} — ${finish.name}`}
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="flex items-center justify-between bg-[#111215] px-5 py-3.5 text-sm text-white">
              <span>
                {product.officialName} · {finish.name} — {product.detailHighlight.title}
              </span>
              <button
                type="button"
                onClick={() => setMacroModal((m) => ({ ...m, open: false }))}
                className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#111215]"
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
