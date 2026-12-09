import type { ScaleConnection } from './connection';

/** Native (Android per USB-OTG) folgt als eigenes Modul; bis dahin manuelle Eingabe. */
export function createScale(): ScaleConnection {
  return {
    isSupported: () => false,
    connect: async (on) => on({ kind: 'unsupported', reason: 'Waagenanbindung auf diesem Gerät folgt. Gewicht bitte eintippen.' }),
    disconnect: async () => {},
    zero: async () => {},
    tare: async () => {},
  };
}
