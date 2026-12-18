export type CategoryId =
  | "iphone"
  | "mac"
  | "ipad"
  | "watch"
  | "airpods"
  | "accessories";

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  navLabel: string;
  heroWord: string;
  heroProductSlug: string;
  shortDescription: string;
}

export interface StudioPalette {
  /** Deep cyclorama edge vignette hex */
  bgDeep: string;
  /** Midtone studio cyclorama hex */
  bgMid: string;
  /** Specular key reflection glow hex */
  bgGlow: string;
  /** Subtle metallic rim highlight hex */
  rimHighlight: string;
  /** Text color over the cyclorama (high contrast) */
  fgText: string;
  /** Muted secondary text color over the cyclorama */
  fgMuted: string;
  /** Giant display word color behind product */
  wordColor: string;
  /** Primary pill button background */
  ctaBg: string;
  /** Primary pill button text */
  ctaText: string;
  /** Accent line for editorial continuation below hero */
  editorialAccent: string;
  /** Light editorial surface tint */
  editorialTint: string;
}

export interface ProductFinish {
  id: string;
  name: string;
  nameRu: string;
  swatchHex: string;
  swatchRingHex: string;
  materialNote: string;
  palette: StudioPalette;
}

export interface ConfigOptionValue {
  id: string;
  label: string;
  detail?: string;
}

export interface ConfigOptionGroup {
  key: "chip" | "memory" | "storage" | "caseSize" | "connectivity" | "cableLength";
  label: string;
  values: ConfigOptionValue[];
}

export interface ProductVariant {
  /** Single canonical variantId linking hero, PDP, search, cart, finale, and email */
  variantId: string;
  productSlug: string;
  finishId: string;
  chip?: string;
  memory?: string;
  storage?: string;
  caseSize?: string;
  connectivity?: string;
  cableLength?: string;
  sku: string;
  /** Human-readable concise variant summary in Russian */
  summaryRu: string;
}

export interface StorePriceRecord {
  variantId: string;
  priceRub: number;
  inStock: boolean;
  stockCount: number;
  maxPerOrder: number;
}

export interface ProductMediaSpec {
  /** Transparent hero cutout for desktop 1586x992 / 16:10 composition */
  heroCutoutDesktop: (finishId: string) => string;
  /** Transparent hero cutout for mobile 9:16 portrait composition */
  heroCutoutMobile: (finishId: string) => string;
  /** First-to-Last Frame reveal MP4 video path */
  revealVideoPath: string;
  /** First frame still (exact match to start of reveal video) */
  firstFramePoster: string;
  /** Last frame still (exact match to end of reveal video and viewer initial state) */
  lastFramePoster: string;
  /** Mobile poster */
  mobilePoster: string;
  /** Macro detail studio image */
  macroImage: (finishId: string) => string;
  /** Studio 3/4 view for product viewer & cart thumbnails */
  studioView: (finishId: string) => string;
  /** Alternate angle (side profile / detail) for gallery & whip-pan */
  profileView: (finishId: string) => string;
  /** Front or interior view for gallery */
  frontView: (finishId: string) => string;
  /** Motion direction metadata */
  firstFrameNote: string;
  lastFrameNote: string;
  motionDirection: string;
}

export interface SpecEntry {
  label: string;
  value: string;
  group: "Экран" | "Производительность" | "Камера" | "Корпус и габариты" | "Питание и связь" | "Особенности";
}

export interface ProductRecord {
  slug: string;
  category: CategoryId;
  officialName: string;
  shortName: string;
  generation: string;
  releaseYear: number;
  region: string;
  verifiedAt: string;
  /** Concise factual editorial line (no marketing fluff) */
  factualLead: string;
  /** Single verified detail highlighted in the editorial block */
  detailHighlight: {
    title: string;
    body: string;
    metricLabel: string;
    metricValue: string;
  };
  dimensionsMm: {
    width: number;
    height: number;
    depth: number;
  };
  weightGrams: number;
  /** Quick comparison values for the home comparison matrix */
  compareMetrics: {
    display: string;
    chip: string;
    weight: string;
    storageOrBattery: string;
    keyFeature: string;
  };
  finishes: ProductFinish[];
  defaultFinishId: string;
  optionGroups: ConfigOptionGroup[];
  /** Explicit rule explanations for incompatible combinations */
  compatibilityConstraints?: {
    ruleDescription: string;
    check: (selection: Partial<Record<ConfigOptionGroup["key"], string>>) => string | null;
  }[];
  variants: ProductVariant[];
  defaultVariantId: string;
  specs: SpecEntry[];
  inTheBox: string[];
  compatibleAccessorySlugs: string[];
  compatibilityReasons: Record<string, string>;
  /** Verified official Apple source URLs */
  specSources: { label: string; url: string }[];
  media: ProductMediaSpec;
  /** Whether this model is the hero showcase representative for its category */
  isCategoryHero?: boolean;
}
