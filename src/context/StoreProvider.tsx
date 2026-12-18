"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { resolveVariantById } from "@/data/catalog-helpers";

export interface CartItem {
  variantId: string;
  quantity: number;
  addedAtPriceRub: number;
}

export interface HeroSessionState {
  sceneIndex: number;
  finishBySlug: Record<string, string>;
  manuallyPaused: boolean;
}

interface RemovedUndoState {
  item: CartItem;
  expiresAt: number;
}

interface FlyToBagEvent {
  id: number;
  thumbnail: string;
  fromX: number;
  fromY: number;
}

interface StoreContextValue {
  items: CartItem[];
  totalCount: number;
  subtotalRub: number;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (
    variantId: string,
    qty?: number,
    originRect?: { x: number; y: number; thumbnail: string }
  ) => { ok: boolean; message: string };
  updateQuantity: (variantId: string, quantity: number) => void;
  replaceVariant: (oldVariantId: string, newVariantId: string) => void;
  removeItem: (variantId: string) => void;
  undoRemove: () => void;
  lastRemoved: RemovedUndoState | null;
  clearPurchasedVariants: (variantIds: string[]) => void;
  acknowledgePriceUpdates: () => void;
  toastMessage: string | null;
  flyEvent: FlyToBagEvent | null;
  reducedMotion: boolean;
  setManualReducedMotion: (val: boolean) => void;
  manualReducedMotion: boolean;
  heroState: HeroSessionState;
  setHeroState: React.Dispatch<React.SetStateAction<HeroSessionState>>;
  hydrated: boolean;
}

const CART_STORAGE_KEY = "forma_chroma_cart_v1";
const HERO_STORAGE_KEY = "forma_chroma_hero_v1";
const MOTION_STORAGE_KEY = "forma_chroma_reduced_motion_v1";

const DEFAULT_HERO_STATE: HeroSessionState = {
  sceneIndex: 0,
  finishBySlug: {
    "iphone-18-pro": "burgundy",
  },
  manuallyPaused: false,
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lastRemoved, setLastRemoved] = useState<RemovedUndoState | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [flyEvent, setFlyEvent] = useState<FlyToBagEvent | null>(null);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const [manualReducedMotion, setManualReducedMotionState] = useState(false);
  const [heroState, setHeroState] = useState<HeroSessionState>(DEFAULT_HERO_STATE);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted cart, hero return state, and reduced-motion preference
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          setItems(
            parsed.filter(
              (i) =>
                typeof i?.variantId === "string" &&
                typeof i?.quantity === "number" &&
                i.quantity > 0
            )
          );
        }
      }
    } catch {
      // ignore corrupted storage
    }

    try {
      const savedHero = sessionStorage.getItem(HERO_STORAGE_KEY);
      if (savedHero) {
        const parsed = JSON.parse(savedHero);
        if (typeof parsed?.sceneIndex === "number") {
          setHeroState({
            sceneIndex: parsed.sceneIndex,
            finishBySlug: parsed.finishBySlug ?? { "iphone-18-pro": "burgundy" },
            manuallyPaused: Boolean(parsed.manuallyPaused),
          });
        }
      }
    } catch {
      // ignore
    }

    try {
      const savedMotion = localStorage.getItem(MOTION_STORAGE_KEY);
      if (savedMotion === "true") {
        setManualReducedMotionState(true);
      }
    } catch {
      // ignore
    }

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystemReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setSystemReducedMotion(e.matches);
    mq.addEventListener("change", onMq);
    setHydrated(true);

    return () => mq.removeEventListener("change", onMq);
  }, []);

  // Persist cart
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, hydrated]);

  // Persist hero state across navigation & back button
  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(HERO_STORAGE_KEY, JSON.stringify(heroState));
    } catch {
      // ignore
    }
  }, [heroState, hydrated]);

  const reducedMotion = systemReducedMotion || manualReducedMotion;

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = reducedMotion ? "true" : "false";
  }, [reducedMotion]);

  const setManualReducedMotion = useCallback((val: boolean) => {
    setManualReducedMotionState(val);
    try {
      localStorage.setItem(MOTION_STORAGE_KEY, val ? "true" : "false");
    } catch {
      // ignore
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    if (!lastRemoved) return;
    const t = setTimeout(() => setLastRemoved(null), 7000);
    return () => clearTimeout(t);
  }, [lastRemoved]);

  const addItem = useCallback(
    (
      variantId: string,
      qty = 1,
      originRect?: { x: number; y: number; thumbnail: string }
    ) => {
      const resolved = resolveVariantById(variantId);
      if (!resolved) {
        return { ok: false, message: "Выбранный вариант недоступен." };
      }
      if (!resolved.pricing.inStock || resolved.pricing.stockCount <= 0) {
        showToast("Этого варианта сейчас нет в наличии.");
        return { ok: false, message: "Этого варианта сейчас нет в наличии." };
      }

      const maxAllowed = Math.min(
        resolved.pricing.stockCount,
        resolved.pricing.maxPerOrder
      );

      let statusMsg = `Добавлено: ${resolved.product.shortName}`;

      setItems((prev) => {
        const existing = prev.find((i) => i.variantId === variantId);
        if (existing) {
          const nextQty = Math.min(maxAllowed, existing.quantity + qty);
          if (nextQty === existing.quantity) {
            statusMsg = `В корзине уже максимум (${maxAllowed} шт.) для этого варианта.`;
            return prev;
          }
          return prev.map((i) =>
            i.variantId === variantId
              ? {
                  ...i,
                  quantity: nextQty,
                  addedAtPriceRub: resolved.pricing.priceRub,
                }
              : i
          );
        }
        return [
          ...prev,
          {
            variantId,
            quantity: Math.min(maxAllowed, qty),
            addedAtPriceRub: resolved.pricing.priceRub,
          },
        ];
      });

      if (originRect && !reducedMotion) {
        setFlyEvent({
          id: Date.now(),
          thumbnail: originRect.thumbnail,
          fromX: originRect.x,
          fromY: originRect.y,
        });
        setTimeout(() => setFlyEvent(null), 650);
      }

      showToast(statusMsg);
      return { ok: true, message: statusMsg };
    },
    [reducedMotion, showToast]
  );

  const updateQuantity = useCallback(
    (variantId: string, quantity: number) => {
      if (quantity <= 0) {
        setItems((prev) => {
          const found = prev.find((i) => i.variantId === variantId);
          if (found) {
            setLastRemoved({ item: found, expiresAt: Date.now() + 7000 });
          }
          return prev.filter((i) => i.variantId !== variantId);
        });
        return;
      }
      const resolved = resolveVariantById(variantId);
      const maxAllowed = resolved
        ? Math.min(resolved.pricing.stockCount, resolved.pricing.maxPerOrder)
        : 1;
      const clamped = Math.max(1, Math.min(maxAllowed, quantity));
      setItems((prev) =>
        prev.map((i) =>
          i.variantId === variantId ? { ...i, quantity: clamped } : i
        )
      );
    },
    []
  );

  const replaceVariant = useCallback((oldVariantId: string, newVariantId: string) => {
    if (oldVariantId === newVariantId) return;
    const resolvedNew = resolveVariantById(newVariantId);
    if (!resolvedNew || !resolvedNew.pricing.inStock) return;

    setItems((prev) => {
      const oldItem = prev.find((i) => i.variantId === oldVariantId);
      if (!oldItem) return prev;
      const existingTarget = prev.find((i) => i.variantId === newVariantId);
      const maxAllowed = Math.min(
        resolvedNew.pricing.stockCount,
        resolvedNew.pricing.maxPerOrder
      );

      if (existingTarget) {
        return prev
          .filter((i) => i.variantId !== oldVariantId)
          .map((i) =>
            i.variantId === newVariantId
              ? {
                  ...i,
                  quantity: Math.min(maxAllowed, i.quantity + oldItem.quantity),
                  addedAtPriceRub: resolvedNew.pricing.priceRub,
                }
              : i
          );
      }

      return prev.map((i) =>
        i.variantId === oldVariantId
          ? {
              variantId: newVariantId,
              quantity: Math.min(maxAllowed, oldItem.quantity),
              addedAtPriceRub: resolvedNew.pricing.priceRub,
            }
          : i
      );
    });
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => {
      const found = prev.find((i) => i.variantId === variantId);
      if (found) {
        setLastRemoved({ item: found, expiresAt: Date.now() + 7000 });
      }
      return prev.filter((i) => i.variantId !== variantId);
    });
  }, []);

  const undoRemove = useCallback(() => {
    if (!lastRemoved) return;
    const restored = lastRemoved.item;
    setLastRemoved(null);
    setItems((prev) => {
      if (prev.some((i) => i.variantId === restored.variantId)) return prev;
      return [...prev, restored];
    });
    showToast("Позиция возвращена в корзину.");
  }, [lastRemoved, showToast]);

  const clearPurchasedVariants = useCallback((variantIds: string[]) => {
    const purchased = new Set(variantIds);
    setItems((prev) => prev.filter((i) => !purchased.has(i.variantId)));
  }, []);

  const acknowledgePriceUpdates = useCallback(() => {
    setItems((prev) =>
      prev.map((item) => {
        const resolved = resolveVariantById(item.variantId);
        if (!resolved) return item;
        return {
          ...item,
          addedAtPriceRub: resolved.pricing.priceRub,
        };
      })
    );
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

  const subtotalRub = useMemo(
    () =>
      items.reduce((sum, i) => {
        const resolved = resolveVariantById(i.variantId);
        if (!resolved) return sum;
        return sum + resolved.pricing.priceRub * i.quantity;
      }, 0),
    [items]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      items,
      totalCount,
      subtotalRub,
      drawerOpen,
      setDrawerOpen,
      addItem,
      updateQuantity,
      replaceVariant,
      removeItem,
      undoRemove,
      lastRemoved,
      clearPurchasedVariants,
      acknowledgePriceUpdates,
      toastMessage,
      flyEvent,
      reducedMotion,
      setManualReducedMotion,
      manualReducedMotion,
      heroState,
      setHeroState,
      hydrated,
    }),
    [
      items,
      totalCount,
      subtotalRub,
      drawerOpen,
      addItem,
      updateQuantity,
      replaceVariant,
      removeItem,
      undoRemove,
      lastRemoved,
      clearPurchasedVariants,
      acknowledgePriceUpdates,
      toastMessage,
      flyEvent,
      reducedMotion,
      setManualReducedMotion,
      manualReducedMotion,
      heroState,
      hydrated,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
