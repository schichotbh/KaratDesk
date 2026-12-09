import { CMD, LineBuffer, parseRadwagLine } from './radwag';
import type { ScaleConnection, ScaleState } from './connection';

// Minimal-Typen der Web Serial API (Chrome / Edge am Desktop).
interface SerialPortLike {
  open(o: { baudRate: number; parity?: 'none' | 'even' | 'odd' }): Promise<void>;
  close(): Promise<void>;
  readable: ReadableStream<Uint8Array> | null;
  writable: WritableStream<Uint8Array> | null;
}
interface SerialLike {
  requestPort(): Promise<SerialPortLike>;
  getPorts(): Promise<SerialPortLike[]>;
}
const serial = (): SerialLike | undefined =>
  typeof navigator !== 'undefined' ? (navigator as unknown as { serial?: SerialLike }).serial : undefined;

/** Radwag-Standard laut Handbuch: 9600 Baud, keine Parität. */
const BAUD = 9600;
const POLL_MS = 250;

export class WebSerialScale implements ScaleConnection {
  private port: SerialPortLike | null = null;
  private reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private onState: (s: ScaleState) => void = () => {};

  isSupported() {
    return !!serial();
  }

  async connect(onState: (s: ScaleState) => void) {
    this.onState = onState;
    const api = serial();
    if (!api) {
      onState({ kind: 'unsupported', reason: 'Dieser Browser kann keine Waage per USB lesen. Bitte Chrome oder Edge verwenden.' });
      return;
    }
    try {
      onState({ kind: 'connecting' });
      const known = await api.getPorts();
      this.port = known[0] ?? (await api.requestPort());
      await this.port.open({ baudRate: BAUD, parity: 'none' });
      onState({ kind: 'connected', reading: null });
      void this.readLoop();
      this.timer = setInterval(() => void this.send(CMD.immediate), POLL_MS);
    } catch (e) {
      onState({ kind: 'error', message: e instanceof Error && e.name === 'NotFoundError' ? 'Keine Waage ausgewählt.' : 'Waage nicht erreichbar. Kabel und Einstellung der Schnittstelle prüfen.' });
    }
  }

  private async readLoop() {
    if (!this.port?.readable) return;
    const decoder = new TextDecoder();
    const lines = new LineBuffer();
    this.reader = this.port.readable.getReader();
    try {
      for (;;) {
        const { value, done } = await this.reader.read();
        if (done) break;
        for (const line of lines.push(decoder.decode(value, { stream: true }))) {
          const reading = parseRadwagLine(line);
          if (reading) this.onState({ kind: 'connected', reading });
        }
      }
    } catch {
      this.onState({ kind: 'error', message: 'Verbindung zur Waage unterbrochen.' });
    } finally {
      this.reader?.releaseLock();
    }
  }

  private async send(cmd: string) {
    const w = this.port?.writable?.getWriter();
    if (!w) return;
    try {
      await w.write(new TextEncoder().encode(cmd));
    } finally {
      w.releaseLock();
    }
  }

  zero() { return this.send(CMD.zero); }
  tare() { return this.send(CMD.tare); }

  async disconnect() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    try { await this.reader?.cancel(); } catch {}
    try { await this.port?.close(); } catch {}
    this.port = null;
    this.onState({ kind: 'disconnected' });
  }
}
