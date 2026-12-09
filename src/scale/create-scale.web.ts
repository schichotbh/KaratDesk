import type { ScaleConnection } from './connection';
import { WebSerialScale } from './web-serial';

export function createScale(): ScaleConnection {
  return new WebSerialScale();
}
