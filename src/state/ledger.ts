import AsyncStorage from '@react-native-async-storage/async-storage';
import { formatReceiptNumber, type Receipt } from '@/domain/receipt';

/**
 * Digitales Ankaufsbuch, vorerst lokal auf dem Gerät.
 * Sobald die Cloud-Synchronisation steht, wird von hier aus hochgeladen.
 */
const KEY_RECEIPTS = 'karatdesk.receipts.v1';
const KEY_COUNTER = 'karatdesk.counter.v1';

let queue: Promise<unknown> = Promise.resolve();
/** Schreibvorgänge nacheinander, damit keine Belegnummer doppelt vergeben wird. */
const serial = <T,>(fn: () => Promise<T>) => (queue = queue.then(fn, fn)) as Promise<T>;

export async function nextReceiptNumber(now = new Date()): Promise<string> {
  return serial(async () => {
    const year = now.getFullYear();
    const raw = await AsyncStorage.getItem(KEY_COUNTER);
    const c = raw ? (JSON.parse(raw) as { year: number; seq: number }) : { year, seq: 0 };
    const seq = c.year === year ? c.seq + 1 : 1;
    await AsyncStorage.setItem(KEY_COUNTER, JSON.stringify({ year, seq }));
    return formatReceiptNumber(year, seq);
  });
}

export async function saveReceipt(r: Receipt) {
  return serial(async () => {
    const all = await listReceipts();
    await AsyncStorage.setItem(KEY_RECEIPTS, JSON.stringify([r, ...all]));
  });
}

export async function listReceipts(): Promise<Receipt[]> {
  const raw = await AsyncStorage.getItem(KEY_RECEIPTS);
  return raw ? (JSON.parse(raw) as Receipt[]) : [];
}
