import type { ScaleReading } from './radwag';

export type ScaleState =
  | { kind: 'unsupported'; reason: string }
  | { kind: 'disconnected' }
  | { kind: 'connecting' }
  | { kind: 'connected'; reading: ScaleReading | null }
  | { kind: 'error'; message: string };

export interface ScaleConnection {
  isSupported(): boolean;
  connect(onState: (s: ScaleState) => void): Promise<void>;
  disconnect(): Promise<void>;
  zero(): Promise<void>;
  tare(): Promise<void>;
}
