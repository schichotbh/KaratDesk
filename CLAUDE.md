# KaratDesk

Ankaufs- und Gutachten-Software für Edelmetallhändler (AT/DE). Expo (Router, TypeScript) für Tablet, Handy und Browser.

- `src/domain/` – reine Logik ohne React: Preisberechnung (`pricing.ts`, Beträge in Cent, Angebot auf volle Euro abgerundet), Legierungen und Münzkatalog (`metals.ts`), deutsches Zahlenformat (`format.ts`).
- `src/scale/` – Waagenanbindung. `radwag.ts` = Radwag-Protokoll (R-Serie, Befehle `S`/`SI`, Spaltenformat laut Handbuch). Web: Web Serial (Chrome/Edge) über USB-B, 9600 Baud. Native: noch offen (Android USB-OTG als eigenes Modul).
- `src/theme/tokens.ts` – Designsystem „Probierstein“: dunkle Schieferfläche für Messwerte, Gold nur als Strich/Signal, Schrift Archivo, Ziffern tabellarisch. Keine Farben oder Schriftgrößen hart im Code, immer Tokens.
- Kundenansicht zeigt nie Kurs, Abschlag oder Marge.
- Texte in der Oberfläche auf Deutsch, Sie-Form gegenüber Endkunden, Du-Form gegenüber dem Händler.

Prüfen vor Abschluss: `npm test`, `npx tsc --noEmit`.
