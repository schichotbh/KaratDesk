const LOCALE = 'de-AT';

const euro0 = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, minimumFractionDigits: 0 });
const num2 = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatEuro = (cents: number) => euro0.format(Math.round(cents / 100));
export const formatGrams = (g: number) => `${num2.format(g)}\u00A0g`;
export const formatRate = (euroPerGram: number) => num2.format(euroPerGram);
export const formatNumber2 = (n: number) => num2.format(n);

/** Liest deutsche Eingaben wie „12,40“ oder „1.234,5“. */
export function parseDecimal(text: string): number {
  const t = text.trim().replace(/\s/g, '');
  if (!t) return NaN;
  const normalized = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t;
  return Number(normalized);
}
