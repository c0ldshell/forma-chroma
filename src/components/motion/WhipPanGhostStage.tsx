"use client";

import React, { useEffect, useRef, useState } from "react";
import { useStore } from "@/context/StoreProvider";

interface WhipPanGhostStageProps {
  src: string;
  alt: string;
  /** Direction along X axis: 1 (right-to-left pan) or -1 (left-to-right pan) */
  direction?: 1 | -1;
  /** Stronger whip-pan for manual switches; gentler for auto showcase */
  intensity?: "whip" | "gentle";
  /** Object fit mode inside container */
  fit?: "cover" | "contain";
  className?: string;
  imgClassName?: string;
  /** Subtle pointer parallax on desktop hover (never moves hit targets) */
  enableParallax?: boolean;
  priority?: boolean;
  /** Optional click callback (e.g. open macro from click point) */
  onStageClick?: (origin: { xPercent: number; yPercent: number }) => void;
}

/**
 * Whip-Pan Transition with Directional Ghost-Smear.
 * Renders 4 decaying trailing ghosts strictly along the motion vector during peak
 * whip velocity (480–560 ms), leaving UI chrome, header, price, and CTA untouched
 * and settling to a razor-sharp clean frame. Rapid clicks retarget immediately.
 */
export function WhipPanGhostStage({
  src,
  alt,
  direction = 1,
  intensity = "whip",
  fit = "contain",
  className = "",
  imgClassName = "",
  enableParallax = false,
  priority = false,
  onStageClick,
}: WhipPanGhostStageProps) {
  const { reducedMotion } = useStore();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [displayedSrc, setDisplayedSrc] = useState(src);
  const [displayedAlt, setDisplayedAlt] = useState(alt);
  const [isAnimating, setIsAnimating] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const activeImgRef = useRef<HTMLImageElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const latestReqId = useRef(0);
  const parallaxRef = useRef({ x: 0, y: 0 });
  const [parallaxStyle, setParallaxStyle] = useState({ x: 0, y: 0 });

  // Clean up any pending animation on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Load initial image ref for smooth first transition
  useEffect(() => {
    if (!activeImgRef.current) {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        activeImgRef.current = img;
      };
      img.src = src;
    }
  }, [src]);

  // Trigger Whip-Pan Directional Ghost-Smear when src changes
  useEffect(() => {
    if (src === displayedSrc) {
      setDisplayedAlt(alt);
      return;
    }

    const reqId = ++latestReqId.current;

    // Preload incoming image first — hold current frame until decoded!
    const nextImg = new Image();
    nextImg.decoding = "async";
    nextImg.src = src;

    const finishInstant = () => {
      if (reqId !== latestReqId.current) return;
      activeImgRef.current = nextImg;
      setDisplayedSrc(src);
      setDisplayedAlt(alt);
      setIsAnimating(false);
      setLoadError(false);
    };

    nextImg.onerror = () => {
      if (reqId !== latestReqId.current) return;
      setLoadError(true);
      setIsAnimating(false);
    };

    nextImg.onload = () => {
      if (reqId !== latestReqId.current) return;
      const prevImg = activeImgRef.current;
      const container = containerRef.current;
      const canvas = canvasRef.current;

      if (reducedMotion || !prevImg || !container || !canvas) {
        finishInstant();
        return;
      }

      const rect = container.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) {
        finishInstant();
        return;
      }

      // Cap DPR to 1.5 for smooth 60fps on weak GPUs
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        finishInstant();
        return;
      }

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }

      setIsAnimating(true);

      const duration = intensity === "whip" ? 520 : 620;
      const travelPx =
        rect.width * (intensity === "whip" ? 0.24 : 0.13) * dpr;
      const smearCount = intensity === "whip" ? 5 : 3;
      const startTime = performance.now();

      const drawFitted = (
        img: HTMLImageElement,
        offsetX: number,
        alpha: number,
        scale = 1
      ) => {
        if (alpha <= 0.005) return;
        const cw = canvas.width;
        const ch = canvas.height;
        const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        const boxAspect = cw / Math.max(1, ch);

        let drawW = cw;
        let drawH = ch;
        if (fit === "cover") {
          if (imgAspect > boxAspect) {
            drawH = ch;
            drawW = ch * imgAspect;
          } else {
            drawW = cw;
            drawH = cw / imgAspect;
          }
        } else {
          if (imgAspect > boxAspect) {
            drawW = cw;
            drawH = cw / imgAspect;
          } else {
            drawH = ch;
            drawW = ch * imgAspect;
          }
        }

        drawW *= scale;
        drawH *= scale;
        const dx = (cw - drawW) / 2 + offsetX;
        const dy = (ch - drawH) / 2;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.drawImage(img, dx, dy, drawW, drawH);
        ctx.restore();
      };

      const renderStep = (now: number) => {
        if (reqId !== latestReqId.current) return;
        const rawT = Math.min(1, (now - startTime) / duration);

        // Fast ramp-up, sharp whip peak around t=0.38, smooth crisp brake
        const easeOut = 1 - Math.pow(1 - rawT, 3.6);
        // Instantaneous velocity bell curve peaking in the middle of the pan
        const velocity = Math.sin(Math.pow(rawT, 0.72) * Math.PI);

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const dirSign = direction;
        const smearSpan =
          velocity * (intensity === "whip" ? 0.12 : 0.06) * canvas.width;

        if (rawT < 0.44) {
          // Outgoing subject accelerating out with directional ghost trails behind it
          const outP = rawT / 0.44;
          const outEase = outP * outP * outP;
          const baseX = -dirSign * outEase * travelPx;
          const outAlpha = Math.max(0, 1 - outEase * 1.15);

          for (let g = smearCount; g >= 1; g--) {
            const frac = g / smearCount;
            drawFitted(
              prevImg,
              baseX + dirSign * frac * smearSpan,
              outAlpha * (0.28 * (1 - frac * 0.78)),
              1
            );
          }
          drawFitted(prevImg, baseX, outAlpha, 1);
        }

        if (rawT > 0.24) {
          // Incoming subject whipping in with decaying trailing ghost-smear along motion vector
          const inP = Math.min(1, (rawT - 0.24) / 0.76);
          const inEase = 1 - Math.pow(1 - inP, 3.8);
          const baseX = dirSign * (1 - inEase) * travelPx;
          const inAlpha = Math.min(1, inP * 2.4);
          const trailVelocity = Math.pow(1 - inEase, 0.9) * velocity;

          if (trailVelocity > 0.02) {
            for (let g = smearCount; g >= 1; g--) {
              const frac = g / smearCount;
              const ghostOffset =
                baseX + dirSign * frac * smearSpan * 1.35 * trailVelocity;
              const ghostAlpha =
                inAlpha * trailVelocity * (0.34 * (1 - frac * 0.76));
              drawFitted(nextImg, ghostOffset, ghostAlpha, 1);
            }
          }
          drawFitted(nextImg, baseX, inAlpha, 0.985 + 0.015 * easeOut);
        }

        if (rawT < 1) {
          rafRef.current = requestAnimationFrame(renderStep);
        } else {
          // Completely clear trails and hand back to razor-sharp resting image
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          finishInstant();
        }
      };

      rafRef.current = requestAnimationFrame(renderStep);
    };
  }, [src, alt, displayedSrc, direction, intensity, fit, reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enableParallax || reducedMotion || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    parallaxRef.current = { x: nx * -7, y: ny * -5 };
    setParallaxStyle(parallaxRef.current);
  };

  const handlePointerLeave = () => {
    if (!enableParallax) return;
    setParallaxStyle({ x: 0, y: 0 });
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onStageClick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    onStageClick({
      xPercent: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100,
      yPercent: ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100,
    });
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onStageClick ? handleClick : undefined}
      className={`relative overflow-hidden ${onStageClick ? "cursor-zoom-in" : ""} ${className}`}
    >
      {!loadError ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={displayedSrc}
          alt={displayedAlt}
          fetchPriority={priority ? "high" : "auto"}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          style={
            enableParallax && !reducedMotion
              ? {
                  transform: `translate3d(${parallaxStyle.x}px, ${parallaxStyle.y}px, 0)`,
                  transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
                }
              : undefined
          }
          className={`h-full w-full ${
            fit === "cover" ? "object-cover" : "object-contain"
          } ${isAnimating ? "opacity-0" : "opacity-100"} ${imgClassName}`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-6 text-center text-sm opacity-75">
          {alt}
        </div>
      )}

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full ${
          isAnimating ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
