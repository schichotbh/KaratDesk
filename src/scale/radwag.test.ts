/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRadwagLine, LineBuffer } from './radwag.ts';

/** Baut eine Antwortzeile exakt nach Handbuch (Spalten 1–3, 5, 7, 8–16, 18–20). */
const frame = (cmd: string, st: string, sign: string, mass: string, unit: string) =>
  cmd.padEnd(3) + ' ' + st + ' ' + sign + mass.padStart(9) + ' ' + unit.padEnd(3) + '\r\n';

test('stabiles Gewicht in Gramm', () => {
  assert.deepEqual(parseRadwagLine(frame('SI', ' ', ' ', '12.403', 'g')), { grams: 12.403, status: 'stable', unit: 'g' });
});

test('instabil, negativ, Kilogramm', () => {
  assert.deepEqual(parseRadwagLine(frame('S', '?', '-', '0.012', 'kg')), { grams: -12, status: 'unstable', unit: 'kg' });
});

test('Überlast wird erkannt', () => {
  assert.equal(parseRadwagLine(frame('SI', '^', ' ', '0.000', 'g'))?.status, 'overload');
});

test('Quittungen ohne Masse werden ignoriert', () => {
  assert.equal(parseRadwagLine('SI A\r\n'), null);
  assert.equal(parseRadwagLine('S E\r\n'), null);
  assert.equal(parseRadwagLine('Unsinn'), null);
});

test('Zeilenpuffer setzt Teilstücke zusammen', () => {
  const b = new LineBuffer();
  assert.deepEqual(b.push('SI A\r\nSI    '), ['SI A']);
  assert.deepEqual(b.push('   1.000 g  \r\n'), ['SI       1.000 g  ']);
});
