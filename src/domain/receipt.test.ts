/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatReceiptNumber, maskIban, receiptHtml, hasCustomerData } from './receipt.ts';

const company = { name: 'Muster Edelmetall', address: 'Hauptplatz 1, 8010 Graz', contact: 'office@example.com' };

test('Belegnummer fortlaufend mit führenden Nullen', () => {
  assert.equal(formatReceiptNumber(2026, 42), 'KD-2026-00042');
});

test('IBAN wird auf dem Beleg gekürzt', () => {
  assert.equal(maskIban('AT61 1904 3002 3457 3201'), 'AT61 •••• 3201');
});

test('Beleg ohne Kundendaten zeigt „Keine Angaben“', () => {
  const html = receiptHtml({ number: 'KD-2026-00001', issuedAt: '2026-12-09T10:00:00Z', lines: [{ title: 'Gold 585', detail: '12,40 g', offerCents: 76300 }], totalCents: 76300, payment: { kind: 'bar' }, customer: {}, signature: null }, company);
  assert.match(html, /Keine Angaben/);
  assert.match(html, /Bar ausgezahlt/);
  assert.ok(!hasCustomerData({ name: '  ' }));
});

test('Eingaben werden im HTML maskiert', () => {
  const html = receiptHtml({ number: 'X', issuedAt: '2026-12-09T10:00:00Z', lines: [{ title: '<script>', detail: '', offerCents: 0 }], totalCents: 0, payment: { kind: 'bar' }, customer: { name: 'A & B' }, signature: null }, company);
  assert.ok(!html.includes('<script>'));
  assert.match(html, /A &amp; B/);
});
