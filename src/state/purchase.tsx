import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { MetalId } from '@/domain/metals';
import type { Receipt } from '@/domain/receipt';
import { pricePosition, totals, type PositionInput, type PositionResult, type SpotPrices, type Totals } from '@/domain/pricing';

export interface Position {
  id: string;
  /** Was der Kunde sieht, z. B. „Gold 585“. */
  title: string;
  /** Kundenzeile, z. B. „12,40 g“. */
  detail: string;
  input: PositionInput;
  metal: MetalId | null;
  result: PositionResult;
}

export type Outcome = { kind: 'accepted' | 'declined'; at: number; totals: Totals };

interface PurchaseApi {
  spot: SpotPrices;
  spotIsDemo: boolean;
  positions: Position[];
  totals: Totals;
  add(p: Omit<Position, 'id' | 'result'>): void;
  remove(id: string): void;
  outcome: Outcome | null;
  close(kind: Outcome['kind']): void;
  startNew(): void;
  lastReceipt: Receipt | null;
  setLastReceipt(r: Receipt): void;
}

/** Platzhalterkurse, bis ein Kursanbieter angebunden ist. Euro je Gramm Feinmetall. */
const DEMO_SPOT: SpotPrices = { gold: 128.4, silber: 1.52, platin: 31.2, palladium: 29.8 };

const Ctx = createContext<PurchaseApi | null>(null);

export function PurchaseProvider({ children }: { children: ReactNode }) {
  const [positions, setPositions] = useState<Position[]>([]);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [lastReceipt, setLastReceipt] = useState<Receipt | null>(null);
  const spot = DEMO_SPOT;

  const api = useMemo<PurchaseApi>(() => {
    const t = totals(positions);
    return {
      spot,
      spotIsDemo: true,
      positions,
      totals: t,
      add: (p) =>
        setPositions((ps) => [...ps, { ...p, id: `${Date.now()}-${ps.length}`, result: pricePosition(p.input, spot) }]),
      remove: (id) => setPositions((ps) => ps.filter((p) => p.id !== id)),
      outcome,
      close: (kind) => setOutcome({ kind, at: Date.now(), totals: t }),
      startNew: () => { setPositions([]); setOutcome(null); setLastReceipt(null); },
      lastReceipt,
      setLastReceipt,
    };
  }, [positions, outcome, spot, lastReceipt]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function usePurchase() {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePurchase außerhalb von PurchaseProvider');
  return v;
}
