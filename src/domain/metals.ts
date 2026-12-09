export type MetalId = 'gold' | 'silber' | 'platin' | 'palladium';

export type CategoryId = 'gold' | 'silber' | 'platin' | 'muenze' | 'frei';

export interface Category {
  id: CategoryId;
  label: string;
  /** Metall, dessen Kurs zählt. `null` = freier Preis ohne Kursberechnung. */
  metal: MetalId | null;
  /** Vorausgefüllter Abschlag in Prozent, jederzeit überschreibbar. */
  defaultDiscount: number;
}

export const CATEGORIES: Category[] = [
  { id: 'gold', label: 'Gold', metal: 'gold', defaultDiscount: 18 },
  { id: 'silber', label: 'Silber', metal: 'silber', defaultDiscount: 25 },
  { id: 'platin', label: 'Platin', metal: 'platin', defaultDiscount: 20 },
  { id: 'muenze', label: 'Münzen & Barren', metal: 'gold', defaultDiscount: 3 },
  { id: 'frei', label: 'Uhr & Sonstiges', metal: null, defaultDiscount: 0 },
];

/** Feingehalt in Promille, so wie er gestempelt ist. */
export const ALLOYS: Record<'gold' | 'silber' | 'platin', number[]> = {
  gold: [333, 375, 585, 750, 900, 916, 999],
  silber: [800, 835, 925, 999],
  platin: [950],
};

export const DEFAULT_ALLOY: Record<'gold' | 'silber' | 'platin', number> = {
  gold: 585,
  silber: 925,
  platin: 950,
};

export interface CoinType {
  id: string;
  label: string;
  metal: MetalId;
  /** Feingewicht pro Stück in Gramm. */
  fineGrams: number;
}

const OZ = 31.1035;

export const COINS: CoinType[] = [
  { id: 'krugerrand-1oz', label: 'Krügerrand 1 oz', metal: 'gold', fineGrams: OZ },
  { id: 'philharmoniker-1oz', label: 'Philharmoniker 1 oz', metal: 'gold', fineGrams: OZ },
  { id: 'maple-1oz', label: 'Maple Leaf 1 oz', metal: 'gold', fineGrams: OZ },
  { id: 'dukat-4', label: '4 Dukaten', metal: 'gold', fineGrams: 13.7638 },
  { id: 'dukat-1', label: '1 Dukat', metal: 'gold', fineGrams: 3.4409 },
  { id: 'vreneli-20', label: 'Vreneli 20 Fr.', metal: 'gold', fineGrams: 5.8064 },
  { id: 'barren-100g', label: 'Barren 100 g', metal: 'gold', fineGrams: 100 },
  { id: 'philharmoniker-silber-1oz', label: 'Philharmoniker Silber 1 oz', metal: 'silber', fineGrams: OZ },
];
