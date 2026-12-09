import type { ScaleConnection, ScaleState } from './connection';

/** Simulierte Waage für Vorführungen ohne Hardware: schwankt kurz, wird dann stabil. */
export function createDemoScale(): ScaleConnection {
  let timer: ReturnType<typeof setInterval> | null = null;
  const targets = [12.4, 3.85, 27.1, 6.02, 54.33];
  let i = 0;
  return {
    isSupported: () => true,
    async connect(on: (s: ScaleState) => void) {
      let t = 0;
      on({ kind: 'connected', reading: { grams: 0, status: 'stable', unit: 'g' } });
      timer = setInterval(() => {
        t += 1;
        const cycle = t % 24;
        const target = targets[i % targets.length];
        if (cycle === 0) i += 1;
        if (cycle < 4) on({ kind: 'connected', reading: { grams: 0, status: 'stable', unit: 'g' } });
        else if (cycle < 9) on({ kind: 'connected', reading: { grams: target + (Math.random() - 0.5) * 0.4, status: 'unstable', unit: 'g' } });
        else on({ kind: 'connected', reading: { grams: target, status: 'stable', unit: 'g' } });
      }, 250);
    },
    async disconnect() { if (timer) clearInterval(timer); },
    zero: async () => {},
    tare: async () => {},
  };
}
