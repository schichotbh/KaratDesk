import type { MetalId } from './metals';

/** Kurse in Euro pro Gramm Feinmetall. */
export type SpotPrices = Record<MetalId, number>;

export type PositionInput =
  | { kind: 'metal'; metal: MetalId; grossGrams: number; deductionGrams?: number; finenessPermille: number; discountPercent: number }
  | { kind: 'coin'; metal: MetalId; fineGramsEach: number; count: number; discountPercent: number }
  | { kind: 'fixed'; priceEuro: number };

export interface PositionResult {
  /** Feingewicht in Gramm (0 bei freiem Preis). */
  fineGrams: number;
  /** Reiner Materialwert zum Kurs, in Cent. */
  meltValueCents: number;
  /** Angebot an den Kunden, in Cent, auf volle Euro abgerundet. */
  offerCents: number;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const finite = (n: number) => (Number.isFinite(n) ? n : 0);

/**
 * Angebot = Feingewicht × Kurs × (1 − Abschlag), abgerundet auf volle Euro.
 * Ungültige Eingaben ergeben 0 statt NaN, damit die Oberfläche nie „NaN €“ zeigt.
 */
export function pricePosition(input: PositionInput, spot: SpotPrices): PositionResult {
  if (input.kind === 'fixed') {
    const euros = Math.max(0, Math.floor(finite(input.priceEuro)));
    return { fineGrams: 0, meltValueCents: 0, offerCents: euros * 100 };
  }

  let fineGrams: number;
  if (input.kind === 'metal') {
    const net = Math.max(0, finite(input.grossGrams) - Math.max(0, finite(input.deductionGrams ?? 0)));
    fineGrams = (net * clamp(finite(input.finenessPermille), 0, 1000)) / 1000;
  } else {
    fineGrams = Math.max(0, Math.floor(finite(input.count))) * Math.max(0, finite(input.fineGramsEach));
  }

  const melt = fineGrams * Math.max(0, finite(spot[input.metal]));
  const discount = clamp(finite(input.discountPercent), 0, 100) / 100;
  const offerEuros = Math.floor(melt * (1 - discount));

  return {
    fineGrams,
    meltValueCents: Math.round(melt * 100),
    offerCents: offerEuros * 100,
  };
}

export interface Totals {
  offerCents: number;
  meltValueCents: number;
  /** Erwarteter Rohertrag, wenn zum Schmelzwert verwertet wird. */
  marginCents: number;
  fineGoldGrams: number;
}

export function totals(rows: { result: PositionResult; metal: MetalId | null }[]): Totals {
  let offer = 0, melt = 0, gold = 0;
  for (const r of rows) {
    offer += r.result.offerCents;
    melt += r.result.meltValueCents;
    if (r.metal === 'gold') gold += r.result.fineGrams;
  }
  return { offerCents: offer, meltValueCents: melt, marginCents: melt - offer, fineGoldGrams: gold };
}
