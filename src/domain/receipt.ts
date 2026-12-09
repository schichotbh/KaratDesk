import { formatEuro } from './format.ts';

export type Payment = { kind: 'bar' } | { kind: 'ueberweisung'; iban: string; holder: string };

export interface Customer {
  name?: string;
  birthDate?: string;
  address?: string;
  idNumber?: string;
  idValidUntil?: string;
  email?: string;
}

export interface Signature {
  width: number;
  height: number;
  /** SVG-Pfade (d-Attribute). */
  paths: string[];
}

export interface ReceiptLine {
  title: string;
  detail: string;
  offerCents: number;
}

export interface Receipt {
  number: string;
  issuedAt: string; // ISO
  lines: ReceiptLine[];
  totalCents: number;
  payment: Payment;
  customer: Customer;
  signature: Signature | null;
}

export interface Company {
  name: string;
  address: string;
  contact: string;
}

/** Fortlaufende Belegnummer je Jahr, z. B. KD-2026-00042. */
export function formatReceiptNumber(year: number, seq: number) {
  return `KD-${year}-${String(seq).padStart(5, '0')}`;
}

export const hasCustomerData = (c: Customer) => Object.values(c).some((v) => !!v && String(v).trim());

const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);

export function maskIban(iban: string) {
  const t = iban.replace(/\s/g, '');
  return t.length > 8 ? `${t.slice(0, 4)} •••• ${t.slice(-4)}` : t;
}

export function signatureSvg(sig: Signature, stroke = '#1D2124') {
  const paths = sig.paths.map((d) => `<path d="${esc(d)}" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${sig.width} ${sig.height}" width="260" height="${Math.round((260 * sig.height) / sig.width)}">${paths}</svg>`;
}

/** Ankaufsbeleg als druckfertiges HTML (A4). Daraus entsteht das PDF. */
export function receiptHtml(r: Receipt, company: Company) {
  const date = new Date(r.issuedAt);
  const when = date.toLocaleString('de-AT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const c = r.customer;
  const customerRows = [
    ['Name', c.name], ['Anschrift', c.address], ['Geburtsdatum', c.birthDate], ['Ausweisnummer', c.idNumber], ['Ausweis gültig bis', c.idValidUntil],
  ].filter(([, v]) => v && String(v).trim()) as [string, string][];

  const lines = r.lines
    .map((l) => `<tr><td><strong>${esc(l.title)}</strong><br><span class="muted">${esc(l.detail)}</span></td><td class="num">${esc(formatEuro(l.offerCents))}</td></tr>`)
    .join('');

  const payment = r.payment.kind === 'bar'
    ? 'Bar ausgezahlt'
    : `Überweisung an ${esc(r.payment.holder || '–')}, IBAN ${esc(maskIban(r.payment.iban))}`;

  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Ankaufsbeleg ${esc(r.number)}</title>
<style>
@page{size:A4;margin:18mm}
@media screen{body{padding:18mm;max-width:174mm}}
body{font-family:Archivo,Helvetica,Arial,sans-serif;color:#1D2124;font-size:11pt;line-height:1.45;margin:0}
.head{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #23272A;padding-bottom:10pt}
.co{font-weight:700;font-size:15pt}.muted{color:#5A6166}
h1{font-size:20pt;margin:18pt 0 2pt;letter-spacing:-.3pt}
.streak{width:40pt;height:3pt;background:#C9A13B;transform:skewX(-20deg);margin:4pt 0 14pt}
table{width:100%;border-collapse:collapse}
td{padding:7pt 0;border-bottom:1px solid #D5D9D3;vertical-align:top}
.num{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.total td{border-bottom:0;padding-top:10pt;font-size:14pt;font-weight:700}
.meta{display:grid;grid-template-columns:1fr 1fr;gap:18pt;margin-top:18pt}
.box h2{font-size:10pt;margin:0 0 4pt;color:#5A6166;font-weight:600}
.sign{margin-top:22pt}.sign .line{border-top:1px solid #1D2124;width:260px;padding-top:3pt;font-size:9pt}
.note{margin-top:16pt;font-size:9pt;color:#5A6166}
</style></head><body>
<div class="head"><div><div class="co">${esc(company.name)}</div><div class="muted">${esc(company.address)}<br>${esc(company.contact)}</div></div>
<div style="text-align:right"><div class="muted">Beleg-Nr.</div><div style="font-weight:700;font-size:13pt">${esc(r.number)}</div><div class="muted">${esc(when)}</div></div></div>
<h1>Ankaufsbeleg</h1><div class="streak"></div>
<table>${lines}<tr class="total"><td>Gesamt</td><td class="num">${esc(formatEuro(r.totalCents))}</td></tr></table>
<div class="meta">
<div class="box"><h2>Auszahlung</h2>${payment}</div>
<div class="box"><h2>Verkäufer</h2>${customerRows.length ? customerRows.map(([k, v]) => `${esc(k)}: ${esc(v)}`).join('<br>') : '<span class="muted">Keine Angaben</span>'}</div>
</div>
<div class="sign">${r.signature ? signatureSvg(r.signature) : '<div style="height:60px"></div>'}<div class="line">Unterschrift Verkäufer</div></div>
<p class="note">Der Verkäufer bestätigt, dass die verkaufte Ware sein Eigentum ist und frei von Rechten Dritter. ${r.payment.kind === 'bar' ? 'Der Betrag wurde bar ausgezahlt.' : 'Der Betrag wird auf das angegebene Konto überwiesen.'}</p>
</body></html>`;
}
