import type { StorePriceRecord } from "./types";

/**
 * Separate independent store pricing and stock table (RUB).
 * Strictly separated from official Apple technical specifications.
 * Prices are illustrative store catalog pricing in rubles and validated server-side.
 */
export const STORE_PRICING_TABLE: Record<string, StorePriceRecord> = {
  // === iPhone 18 Pro (4 finishes x 4 capacities = 16 variants) ===
  "iphone-18-pro-burgundy-256gb": { variantId: "iphone-18-pro-burgundy-256gb", priceRub: 139990, inStock: true, stockCount: 9, maxPerOrder: 3 },
  "iphone-18-pro-burgundy-512gb": { variantId: "iphone-18-pro-burgundy-512gb", priceRub: 162990, inStock: true, stockCount: 6, maxPerOrder: 3 },
  "iphone-18-pro-burgundy-1tb": { variantId: "iphone-18-pro-burgundy-1tb", priceRub: 186990, inStock: true, stockCount: 4, maxPerOrder: 2 },
  "iphone-18-pro-burgundy-2tb": { variantId: "iphone-18-pro-burgundy-2tb", priceRub: 229990, inStock: true, stockCount: 2, maxPerOrder: 1 },

  "iphone-18-pro-glacier-256gb": { variantId: "iphone-18-pro-glacier-256gb", priceRub: 139990, inStock: true, stockCount: 7, maxPerOrder: 3 },
  "iphone-18-pro-glacier-512gb": { variantId: "iphone-18-pro-glacier-512gb", priceRub: 162990, inStock: true, stockCount: 5, maxPerOrder: 3 },
  "iphone-18-pro-glacier-1tb": { variantId: "iphone-18-pro-glacier-1tb", priceRub: 186990, inStock: true, stockCount: 3, maxPerOrder: 2 },
  "iphone-18-pro-glacier-2tb": { variantId: "iphone-18-pro-glacier-2tb", priceRub: 229990, inStock: false, stockCount: 0, maxPerOrder: 1 },

  "iphone-18-pro-silver-256gb": { variantId: "iphone-18-pro-silver-256gb", priceRub: 139990, inStock: true, stockCount: 8, maxPerOrder: 3 },
  "iphone-18-pro-silver-512gb": { variantId: "iphone-18-pro-silver-512gb", priceRub: 162990, inStock: true, stockCount: 6, maxPerOrder: 3 },
  "iphone-18-pro-silver-1tb": { variantId: "iphone-18-pro-silver-1tb", priceRub: 186990, inStock: true, stockCount: 4, maxPerOrder: 2 },
  "iphone-18-pro-silver-2tb": { variantId: "iphone-18-pro-silver-2tb", priceRub: 229990, inStock: true, stockCount: 1, maxPerOrder: 1 },

  "iphone-18-pro-black-256gb": { variantId: "iphone-18-pro-black-256gb", priceRub: 139990, inStock: true, stockCount: 11, maxPerOrder: 3 },
  "iphone-18-pro-black-512gb": { variantId: "iphone-18-pro-black-512gb", priceRub: 162990, inStock: true, stockCount: 7, maxPerOrder: 3 },
  "iphone-18-pro-black-1tb": { variantId: "iphone-18-pro-black-1tb", priceRub: 186990, inStock: true, stockCount: 4, maxPerOrder: 2 },
  "iphone-18-pro-black-2tb": { variantId: "iphone-18-pro-black-2tb", priceRub: 229990, inStock: true, stockCount: 2, maxPerOrder: 1 },

  // === iPhone 18 Pro Max ===
  "iphone-18-pro-max-burgundy-256gb": { variantId: "iphone-18-pro-max-burgundy-256gb", priceRub: 159990, inStock: true, stockCount: 6, maxPerOrder: 3 },
  "iphone-18-pro-max-burgundy-512gb": { variantId: "iphone-18-pro-max-burgundy-512gb", priceRub: 182990, inStock: true, stockCount: 5, maxPerOrder: 3 },
  "iphone-18-pro-max-burgundy-1tb": { variantId: "iphone-18-pro-max-burgundy-1tb", priceRub: 206990, inStock: true, stockCount: 3, maxPerOrder: 2 },
  "iphone-18-pro-max-burgundy-2tb": { variantId: "iphone-18-pro-max-burgundy-2tb", priceRub: 249990, inStock: true, stockCount: 1, maxPerOrder: 1 },

  "iphone-18-pro-max-glacier-256gb": { variantId: "iphone-18-pro-max-glacier-256gb", priceRub: 159990, inStock: true, stockCount: 5, maxPerOrder: 3 },
  "iphone-18-pro-max-glacier-512gb": { variantId: "iphone-18-pro-max-glacier-512gb", priceRub: 182990, inStock: true, stockCount: 4, maxPerOrder: 3 },
  "iphone-18-pro-max-glacier-1tb": { variantId: "iphone-18-pro-max-glacier-1tb", priceRub: 206990, inStock: true, stockCount: 2, maxPerOrder: 2 },
  "iphone-18-pro-max-glacier-2tb": { variantId: "iphone-18-pro-max-glacier-2tb", priceRub: 249990, inStock: true, stockCount: 1, maxPerOrder: 1 },

  "iphone-18-pro-max-silver-256gb": { variantId: "iphone-18-pro-max-silver-256gb", priceRub: 159990, inStock: true, stockCount: 7, maxPerOrder: 3 },
  "iphone-18-pro-max-silver-512gb": { variantId: "iphone-18-pro-max-silver-512gb", priceRub: 182990, inStock: true, stockCount: 5, maxPerOrder: 3 },
  "iphone-18-pro-max-silver-1tb": { variantId: "iphone-18-pro-max-silver-1tb", priceRub: 206990, inStock: true, stockCount: 3, maxPerOrder: 2 },
  "iphone-18-pro-max-silver-2tb": { variantId: "iphone-18-pro-max-silver-2tb", priceRub: 249990, inStock: true, stockCount: 2, maxPerOrder: 1 },

  "iphone-18-pro-max-black-256gb": { variantId: "iphone-18-pro-max-black-256gb", priceRub: 159990, inStock: true, stockCount: 8, maxPerOrder: 3 },
  "iphone-18-pro-max-black-512gb": { variantId: "iphone-18-pro-max-black-512gb", priceRub: 182990, inStock: true, stockCount: 6, maxPerOrder: 3 },
  "iphone-18-pro-max-black-1tb": { variantId: "iphone-18-pro-max-black-1tb", priceRub: 206990, inStock: true, stockCount: 3, maxPerOrder: 2 },
  "iphone-18-pro-max-black-2tb": { variantId: "iphone-18-pro-max-black-2tb", priceRub: 249990, inStock: true, stockCount: 2, maxPerOrder: 1 },

  // === iPhone 17 ===
  "iphone-17-black-256gb": { variantId: "iphone-17-black-256gb", priceRub: 94990, inStock: true, stockCount: 10, maxPerOrder: 3 },
  "iphone-17-black-512gb": { variantId: "iphone-17-black-512gb", priceRub: 114990, inStock: true, stockCount: 6, maxPerOrder: 3 },
  "iphone-17-white-256gb": { variantId: "iphone-17-white-256gb", priceRub: 94990, inStock: true, stockCount: 8, maxPerOrder: 3 },
  "iphone-17-white-512gb": { variantId: "iphone-17-white-512gb", priceRub: 114990, inStock: true, stockCount: 5, maxPerOrder: 3 },
  "iphone-17-mist-blue-256gb": { variantId: "iphone-17-mist-blue-256gb", priceRub: 94990, inStock: true, stockCount: 7, maxPerOrder: 3 },
  "iphone-17-mist-blue-512gb": { variantId: "iphone-17-mist-blue-512gb", priceRub: 114990, inStock: true, stockCount: 4, maxPerOrder: 3 },
  "iphone-17-sage-256gb": { variantId: "iphone-17-sage-256gb", priceRub: 94990, inStock: true, stockCount: 6, maxPerOrder: 3 },
  "iphone-17-sage-512gb": { variantId: "iphone-17-sage-512gb", priceRub: 114990, inStock: true, stockCount: 4, maxPerOrder: 3 },
  "iphone-17-lavender-256gb": { variantId: "iphone-17-lavender-256gb", priceRub: 94990, inStock: true, stockCount: 5, maxPerOrder: 3 },
  "iphone-17-lavender-512gb": { variantId: "iphone-17-lavender-512gb", priceRub: 114990, inStock: true, stockCount: 3, maxPerOrder: 3 },

  // === MacBook Pro 14" (M5 Pro / M5 Max) ===
  "mbp14-space-black-m5pro-24-512": { variantId: "mbp14-space-black-m5pro-24-512", priceRub: 234990, inStock: true, stockCount: 6, maxPerOrder: 2 },
  "mbp14-space-black-m5pro-24-1tb": { variantId: "mbp14-space-black-m5pro-24-1tb", priceRub: 259990, inStock: true, stockCount: 5, maxPerOrder: 2 },
  "mbp14-space-black-m5pro-48-1tb": { variantId: "mbp14-space-black-m5pro-48-1tb", priceRub: 304990, inStock: true, stockCount: 3, maxPerOrder: 2 },
  "mbp14-space-black-m5max-36-1tb": { variantId: "mbp14-space-black-m5max-36-1tb", priceRub: 369990, inStock: true, stockCount: 2, maxPerOrder: 2 },
  "mbp14-space-black-m5max-48-2tb": { variantId: "mbp14-space-black-m5max-48-2tb", priceRub: 439990, inStock: true, stockCount: 1, maxPerOrder: 1 },

  "mbp14-silver-m5pro-24-512": { variantId: "mbp14-silver-m5pro-24-512", priceRub: 234990, inStock: true, stockCount: 5, maxPerOrder: 2 },
  "mbp14-silver-m5pro-24-1tb": { variantId: "mbp14-silver-m5pro-24-1tb", priceRub: 259990, inStock: true, stockCount: 4, maxPerOrder: 2 },
  "mbp14-silver-m5pro-48-1tb": { variantId: "mbp14-silver-m5pro-48-1tb", priceRub: 304990, inStock: true, stockCount: 3, maxPerOrder: 2 },
  "mbp14-silver-m5max-36-1tb": { variantId: "mbp14-silver-m5max-36-1tb", priceRub: 369990, inStock: true, stockCount: 2, maxPerOrder: 2 },
  "mbp14-silver-m5max-48-2tb": { variantId: "mbp14-silver-m5max-48-2tb", priceRub: 439990, inStock: true, stockCount: 2, maxPerOrder: 1 },

  // === MacBook Air 13" (M5) ===
  "mba13-sky-blue-16-512": { variantId: "mba13-sky-blue-16-512", priceRub: 149990, inStock: true, stockCount: 9, maxPerOrder: 3 },
  "mba13-sky-blue-24-512": { variantId: "mba13-sky-blue-24-512", priceRub: 174990, inStock: true, stockCount: 5, maxPerOrder: 3 },
  "mba13-sky-blue-24-1tb": { variantId: "mba13-sky-blue-24-1tb", priceRub: 199990, inStock: true, stockCount: 4, maxPerOrder: 2 },
  "mba13-midnight-16-512": { variantId: "mba13-midnight-16-512", priceRub: 149990, inStock: true, stockCount: 8, maxPerOrder: 3 },
  "mba13-midnight-24-512": { variantId: "mba13-midnight-24-512", priceRub: 174990, inStock: true, stockCount: 6, maxPerOrder: 3 },
  "mba13-midnight-24-1tb": { variantId: "mba13-midnight-24-1tb", priceRub: 199990, inStock: true, stockCount: 3, maxPerOrder: 2 },
  "mba13-starlight-16-512": { variantId: "mba13-starlight-16-512", priceRub: 149990, inStock: true, stockCount: 7, maxPerOrder: 3 },
  "mba13-starlight-24-512": { variantId: "mba13-starlight-24-512", priceRub: 174990, inStock: true, stockCount: 4, maxPerOrder: 3 },
  "mba13-starlight-24-1tb": { variantId: "mba13-starlight-24-1tb", priceRub: 199990, inStock: true, stockCount: 3, maxPerOrder: 2 },
  "mba13-silver-16-512": { variantId: "mba13-silver-16-512", priceRub: 149990, inStock: true, stockCount: 7, maxPerOrder: 3 },
  "mba13-silver-24-512": { variantId: "mba13-silver-24-512", priceRub: 174990, inStock: true, stockCount: 5, maxPerOrder: 3 },
  "mba13-silver-24-1tb": { variantId: "mba13-silver-24-1tb", priceRub: 199990, inStock: true, stockCount: 3, maxPerOrder: 2 },

  // === iPad Pro 13" (M5) ===
  "ipad-pro-13-space-black-256-wifi": { variantId: "ipad-pro-13-space-black-256-wifi", priceRub: 154990, inStock: true, stockCount: 7, maxPerOrder: 3 },
  "ipad-pro-13-space-black-512-wifi": { variantId: "ipad-pro-13-space-black-512-wifi", priceRub: 179990, inStock: true, stockCount: 5, maxPerOrder: 3 },
  "ipad-pro-13-space-black-1tb-wifi": { variantId: "ipad-pro-13-space-black-1tb-wifi", priceRub: 224990, inStock: true, stockCount: 3, maxPerOrder: 2 },
  "ipad-pro-13-space-black-512-cell": { variantId: "ipad-pro-13-space-black-512-cell", priceRub: 204990, inStock: true, stockCount: 4, maxPerOrder: 2 },
  "ipad-pro-13-silver-256-wifi": { variantId: "ipad-pro-13-silver-256-wifi", priceRub: 154990, inStock: true, stockCount: 6, maxPerOrder: 3 },
  "ipad-pro-13-silver-512-wifi": { variantId: "ipad-pro-13-silver-512-wifi", priceRub: 179990, inStock: true, stockCount: 4, maxPerOrder: 3 },
  "ipad-pro-13-silver-1tb-wifi": { variantId: "ipad-pro-13-silver-1tb-wifi", priceRub: 224990, inStock: true, stockCount: 2, maxPerOrder: 2 },
  "ipad-pro-13-silver-512-cell": { variantId: "ipad-pro-13-silver-512-cell", priceRub: 204990, inStock: true, stockCount: 3, maxPerOrder: 2 },

  // === iPad Air 11" (M4) ===
  "ipad-air-11-blue-128-wifi": { variantId: "ipad-air-11-blue-128-wifi", priceRub: 74990, inStock: true, stockCount: 9, maxPerOrder: 3 },
  "ipad-air-11-blue-256-wifi": { variantId: "ipad-air-11-blue-256-wifi", priceRub: 86990, inStock: true, stockCount: 7, maxPerOrder: 3 },
  "ipad-air-11-blue-256-cell": { variantId: "ipad-air-11-blue-256-cell", priceRub: 104990, inStock: true, stockCount: 4, maxPerOrder: 3 },
  "ipad-air-11-purple-128-wifi": { variantId: "ipad-air-11-purple-128-wifi", priceRub: 74990, inStock: true, stockCount: 6, maxPerOrder: 3 },
  "ipad-air-11-purple-256-wifi": { variantId: "ipad-air-11-purple-256-wifi", priceRub: 86990, inStock: true, stockCount: 5, maxPerOrder: 3 },
  "ipad-air-11-starlight-128-wifi": { variantId: "ipad-air-11-starlight-128-wifi", priceRub: 74990, inStock: true, stockCount: 8, maxPerOrder: 3 },
  "ipad-air-11-starlight-256-wifi": { variantId: "ipad-air-11-starlight-256-wifi", priceRub: 86990, inStock: true, stockCount: 5, maxPerOrder: 3 },
  "ipad-air-11-space-gray-128-wifi": { variantId: "ipad-air-11-space-gray-128-wifi", priceRub: 74990, inStock: true, stockCount: 8, maxPerOrder: 3 },
  "ipad-air-11-space-gray-256-wifi": { variantId: "ipad-air-11-space-gray-256-wifi", priceRub: 86990, inStock: true, stockCount: 6, maxPerOrder: 3 },

  // === Apple Watch Series 12 ===
  "watch-s12-dark-bronze-42-gps": { variantId: "watch-s12-dark-bronze-42-gps", priceRub: 52990, inStock: true, stockCount: 8, maxPerOrder: 3 },
  "watch-s12-dark-bronze-46-gps": { variantId: "watch-s12-dark-bronze-46-gps", priceRub: 56990, inStock: true, stockCount: 7, maxPerOrder: 3 },
  "watch-s12-dark-bronze-46-cell": { variantId: "watch-s12-dark-bronze-46-cell", priceRub: 67990, inStock: true, stockCount: 5, maxPerOrder: 3 },
  "watch-s12-black-42-gps": { variantId: "watch-s12-black-42-gps", priceRub: 52990, inStock: true, stockCount: 10, maxPerOrder: 3 },
  "watch-s12-black-46-gps": { variantId: "watch-s12-black-46-gps", priceRub: 56990, inStock: true, stockCount: 9, maxPerOrder: 3 },
  "watch-s12-black-46-cell": { variantId: "watch-s12-black-46-cell", priceRub: 67990, inStock: true, stockCount: 6, maxPerOrder: 3 },
  "watch-s12-light-gold-42-gps": { variantId: "watch-s12-light-gold-42-gps", priceRub: 52990, inStock: true, stockCount: 6, maxPerOrder: 3 },
  "watch-s12-light-gold-46-gps": { variantId: "watch-s12-light-gold-46-gps", priceRub: 56990, inStock: true, stockCount: 5, maxPerOrder: 3 },
  "watch-s12-natural-titanium-46-cell": { variantId: "watch-s12-natural-titanium-46-cell", priceRub: 92990, inStock: true, stockCount: 3, maxPerOrder: 2 },

  // === Apple Watch Ultra 4 ===
  "watch-ultra-4-natural-49-cell": { variantId: "watch-ultra-4-natural-49-cell", priceRub: 99990, inStock: true, stockCount: 5, maxPerOrder: 2 },
  "watch-ultra-4-black-49-cell": { variantId: "watch-ultra-4-black-49-cell", priceRub: 99990, inStock: true, stockCount: 4, maxPerOrder: 2 },

  // === AirPods Pro 3 ===
  "airpods-pro-3-white-usbc": { variantId: "airpods-pro-3-white-usbc", priceRub: 31990, inStock: true, stockCount: 14, maxPerOrder: 4 },

  // === AirPods 5 ===
  "airpods-5-white-anc": { variantId: "airpods-5-white-anc", priceRub: 21990, inStock: true, stockCount: 12, maxPerOrder: 4 },

  // === Accessories ===
  "magsafe-charger-25w-1m": { variantId: "magsafe-charger-25w-1m", priceRub: 5990, inStock: true, stockCount: 18, maxPerOrder: 5 },
  "magsafe-charger-25w-2m": { variantId: "magsafe-charger-25w-2m", priceRub: 7490, inStock: true, stockCount: 14, maxPerOrder: 5 },
  "iphone-18-pro-techwoven-burgundy": { variantId: "iphone-18-pro-techwoven-burgundy", priceRub: 7990, inStock: true, stockCount: 11, maxPerOrder: 4 },
  "iphone-18-pro-techwoven-black": { variantId: "iphone-18-pro-techwoven-black", priceRub: 7990, inStock: true, stockCount: 12, maxPerOrder: 4 },
  "iphone-18-pro-techwoven-olive": { variantId: "iphone-18-pro-techwoven-olive", priceRub: 7990, inStock: true, stockCount: 9, maxPerOrder: 4 },
  "apple-pencil-pro-white": { variantId: "apple-pencil-pro-white", priceRub: 16990, inStock: true, stockCount: 10, maxPerOrder: 3 },
};

export function getStorePrice(variantId: string): StorePriceRecord | undefined {
  return STORE_PRICING_TABLE[variantId];
}
