const NBSP = "\u00A0";

/**
 * Formats an integer ruble price with thin/non-breaking thousand spaces and ₽.
 * Example: 139990 -> "139 990 ₽"
 */
export function formatRub(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return `${formatted}${NBSP}₽`;
}

/**
 * Formats a starting price with "от" only when displaying a range minimum.
 */
export function formatRubFrom(amount: number): string {
  return `от${NBSP}${formatRub(amount)}`;
}

/**
 * Russian plural helper: pluralRu(1, "товар", "товара", "товаров")
 */
export function pluralRu(
  count: number,
  one: string,
  few: string,
  many: string
): string {
  const abs = Math.abs(count) % 100;
  const lastDigit = abs % 10;
  if (abs > 10 && abs < 20) return `${count}${NBSP}${many}`;
  if (lastDigit > 1 && lastDigit < 5) return `${count}${NBSP}${few}`;
  if (lastDigit === 1) return `${count}${NBSP}${one}`;
  return `${count}${NBSP}${many}`;
}

/**
 * Formats grams cleanly in Russian.
 */
export function formatWeightRu(grams: number): string {
  if (grams >= 1000) {
    const kg = (grams / 1000).toFixed(2).replace(".", ",");
    return `${kg}${NBSP}кг`;
  }
  return `${grams}${NBSP}г`;
}
