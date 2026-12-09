/**
 * Radwag-Kommunikationsprotokoll (R-Serie, z. B. PS R2) über RS232 / USB-B.
 * Befehle enden mit CR LF. Antwortformat laut Handbuch:
 *   Spalte 1–3 Befehl, 5 Stabilitätszeichen (Leerzeichen = stabil, ? = instabil,
 *   ^ / v = Bereich über- / unterschritten), 7 Vorzeichen, 8–16 Masse, 18–20 Einheit.
 * Quittungen wie „SI A“, „S I“ (nicht verfügbar) oder „S E“ (Zeitüberschreitung)
 * tragen keine Masse.
 */

export const CMD = {
  /** Stabiles Ergebnis in der Grundeinheit. */
  stable: 'S\r\n',
  /** Sofortiges Ergebnis in der Grundeinheit. */
  immediate: 'SI\r\n',
  zero: 'Z\r\n',
  tare: 'T\r\n',
} as const;

export type ScaleStatus = 'stable' | 'unstable' | 'overload' | 'underload';

export interface ScaleReading {
  grams: number;
  status: ScaleStatus;
  unit: string;
}

const STATUS: Record<string, ScaleStatus> = { ' ': 'stable', '?': 'unstable', '^': 'overload', v: 'underload' };

export function parseRadwagLine(raw: string): ScaleReading | null {
  const line = raw.replace(/[\r\n]+$/, '');
  if (line.length < 18) return null; // Quittung ohne Masse, z. B. „SI A“
  const cmd = line.slice(0, 3).trim();
  const st = line[4];
  const sign = line[6];
  const mass = line.slice(7, 16).trim();
  const unit = line.slice(17, 20).trim();
  if (!/^[A-Z]{1,3}$/.test(cmd) || !/^\d+(\.\d+)?$/.test(mass) || !unit) return null;
  if (!(st in STATUS) || (sign !== ' ' && sign !== '-')) return null;
  const value = Number(mass) * (sign === '-' ? -1 : 1);
  const grams = unit === 'kg' ? value * 1000 : unit === 'mg' ? value / 1000 : value;
  return { grams, status: STATUS[st], unit };
}

/** Zerlegt einen Byte-Strom in Zeilen und behält den unvollständigen Rest. */
export class LineBuffer {
  private rest = '';
  push(chunk: string): string[] {
    this.rest += chunk;
    const parts = this.rest.split(/\r?\n/);
    this.rest = parts.pop() ?? '';
    return parts.filter((p) => p.length > 0);
  }
}
