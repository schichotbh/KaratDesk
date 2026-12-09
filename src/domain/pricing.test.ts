/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pricePosition, totals } from './pricing.ts';
import { parseDecimal } from './format.ts';

const spot = { gold: 128.4, silber: 1.52, platin: 31.2, palladium: 30 };

test('Bruchgold 585, 12,40 g, 18 % Abschlag', () => {
  const r = pricePosition({ kind: 'metal', metal: 'gold', grossGrams: 12.4, finenessPermille: 585, discountPercent: 18 }, spot);
  assert.ok(Math.abs(r.fineGrams - 7.254) < 1e-9);
  assert.equal(r.meltValueCents, 93141);
  assert.equal(r.offerCents, 76300);
});

test('Abzug für Steine wird vom Bruttogewicht abgezogen', () => {
  const r = pricePosition({ kind: 'metal', metal: 'gold', grossGrams: 10, deductionGrams: 2, finenessPermille: 750, discountPercent: 0 }, spot);
  assert.equal(r.fineGrams, 6);
});

test('Manuelle Legierung 583 und Begrenzung auf 1000 ‰', () => {
  const a = pricePosition({ kind: 'metal', metal: 'gold', grossGrams: 10, finenessPermille: 583, discountPercent: 18 }, spot);
  assert.equal(a.offerCents, 61300);
  const b = pricePosition({ kind: 'metal', metal: 'gold', grossGrams: 1, finenessPermille: 5000, discountPercent: 0 }, spot);
  assert.equal(b.fineGrams, 1);
});

test('Münzen: Stückzahl × Feingewicht', () => {
  const r = pricePosition({ kind: 'coin', metal: 'gold', fineGramsEach: 31.1035, count: 2, discountPercent: 3 }, spot);
  assert.equal(r.offerCents, Math.floor(62.207 * 128.4 * 0.97) * 100);
});

test('Ungültige Eingaben ergeben 0 statt NaN', () => {
  const r = pricePosition({ kind: 'metal', metal: 'gold', grossGrams: NaN, finenessPermille: 585, discountPercent: 18 }, spot);
  assert.deepEqual(r, { fineGrams: 0, meltValueCents: 0, offerCents: 0 });
  assert.equal(pricePosition({ kind: 'fixed', priceEuro: -5 }, spot).offerCents, 0);
});

test('Summen zählen nur Gold als Feingold', () => {
  const g = pricePosition({ kind: 'metal', metal: 'gold', grossGrams: 10, finenessPermille: 585, discountPercent: 18 }, spot);
  const s = pricePosition({ kind: 'metal', metal: 'silber', grossGrams: 100, finenessPermille: 925, discountPercent: 25 }, spot);
  const t = totals([{ result: g, metal: 'gold' }, { result: s, metal: 'silber' }]);
  assert.equal(t.fineGoldGrams, 5.85);
  assert.equal(t.offerCents, g.offerCents + s.offerCents);
  assert.equal(t.marginCents, t.meltValueCents - t.offerCents);
});

test('Deutsche Zahleneingabe', () => {
  assert.equal(parseDecimal('12,40'), 12.4);
  assert.equal(parseDecimal('1.234,5'), 1234.5);
  assert.equal(parseDecimal('7.25'), 7.25);
  assert.ok(Number.isNaN(parseDecimal('')));
});
