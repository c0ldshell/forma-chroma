import { CATEGORIES, PRODUCTS } from "./registry";
import { getStorePrice } from "./store-pricing";
import type {
  CategoryId,
  CategoryMeta,
  ProductFinish,
  ProductRecord,
  ProductVariant,
  StorePriceRecord,
} from "./types";

export interface ResolvedVariant {
  product: ProductRecord;
  variant: ProductVariant;
  finish: ProductFinish;
  pricing: StorePriceRecord;
}

export function getCategoryById(id: string): CategoryMeta | undefined {
  return CATEGORIES.find((cat) => cat.id === id);
}

export function getProductBySlug(slug: string): ProductRecord | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductsByCategory(category: CategoryId): ProductRecord[] {
  return PRODUCTS.filter((p) => p.category === category);
}

export function getFinish(
  product: ProductRecord,
  finishId?: string | null
): ProductFinish {
  return (
    product.finishes.find((f) => f.id === finishId) ??
    product.finishes.find((f) => f.id === product.defaultFinishId) ??
    product.finishes[0]
  );
}

export function getMinProductPrice(product: ProductRecord): number {
  const prices = product.variants
    .map((v) => getStorePrice(v.variantId)?.priceRub)
    .filter((n): n is number => typeof n === "number");
  return prices.length > 0 ? Math.min(...prices) : 0;
}

export function getMinFinishPrice(
  product: ProductRecord,
  finishId: string
): { minPrice: number; isExact: boolean } {
  const matching = product.variants
    .filter((v) => v.finishId === finishId)
    .map((v) => getStorePrice(v.variantId)?.priceRub)
    .filter((n): n is number => typeof n === "number");

  if (matching.length === 0) {
    return { minPrice: getMinProductPrice(product), isExact: false };
  }
  const uniquePrices = new Set(matching);
  return {
    minPrice: Math.min(...matching),
    isExact: uniquePrices.size === 1,
  };
}

export function resolveVariantById(variantId: string): ResolvedVariant | null {
  for (const product of PRODUCTS) {
    const variant = product.variants.find((v) => v.variantId === variantId);
    if (variant) {
      const pricing = getStorePrice(variant.variantId);
      if (!pricing) return null;
      return {
        product,
        variant,
        finish: getFinish(product, variant.finishId),
        pricing,
      };
    }
  }
  return null;
}

export function resolveProductVariantFromParams(
  product: ProductRecord,
  params: {
    variant?: string | null;
    finish?: string | null;
    chip?: string | null;
    memory?: string | null;
    storage?: string | null;
    caseSize?: string | null;
    connectivity?: string | null;
    cableLength?: string | null;
  }
): ProductVariant {
  if (params.variant) {
    const direct = product.variants.find((v) => v.variantId === params.variant);
    if (direct) return direct;
  }

  const finishId =
    params.finish && product.finishes.some((f) => f.id === params.finish)
      ? params.finish
      : product.defaultFinishId;

  const exact = product.variants.find((v) => {
    if (v.finishId !== finishId) return false;
    if (params.chip && v.chip !== params.chip) return false;
    if (params.memory && v.memory !== params.memory) return false;
    if (params.storage && v.storage !== params.storage) return false;
    if (params.caseSize && v.caseSize !== params.caseSize) return false;
    if (params.connectivity && v.connectivity !== params.connectivity) return false;
    if (params.cableLength && v.cableLength !== params.cableLength) return false;
    return true;
  });

  if (exact) return exact;

  const byFinish = product.variants.find((v) => v.finishId === finishId);
  if (byFinish) return byFinish;

  return (
    product.variants.find((v) => v.variantId === product.defaultVariantId) ??
    product.variants[0]
  );
}

export function buildProductUrl(
  productSlug: string,
  opts?: { finishId?: string; variantId?: string }
): string {
  const qs = new URLSearchParams();
  if (opts?.variantId) {
    qs.set("variant", opts.variantId);
  } else if (opts?.finishId) {
    qs.set("finish", opts.finishId);
  }
  const query = qs.toString();
  return query ? `/product/${productSlug}?${query}` : `/product/${productSlug}`;
}

export function searchProducts(query: string): ProductRecord[] {
  const q = query.trim().toLowerCase();
  if (!q) return PRODUCTS;
  return PRODUCTS.filter((p) => {
    const haystack = [
      p.officialName,
      p.shortName,
      p.category,
      p.generation,
      p.factualLead,
      ...p.finishes.map((f) => `${f.name} ${f.nameRu}`),
      ...p.specs.map((s) => `${s.label} ${s.value}`),
    ]
      .join(" ")
      .toLowerCase();
    return q.split(/\s+/).every((token) => haystack.includes(token));
  });
}
