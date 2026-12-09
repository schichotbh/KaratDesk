/**
 * KaratDesk-Designsystem.
 * Leitbild: der Probierstein, der schwarze Prüfstein, auf dem Gold einen Strich hinterlässt.
 * Dunkle Schieferfläche für Messwerte, kühles Papier für Arbeitsflächen, Gold nur als Strich und Signal.
 */
export const color = {
  stone: '#23272A', // Probierstein: Kopfzeile, Waagenanzeige, ausgewählte Elemente
  stoneRaised: '#2E3337',
  paper: '#EEF0EC', // Arbeitsfläche
  surface: '#FFFFFF',
  line: '#D5D9D3',
  lineStrong: '#B9BEB6',
  ink: '#1D2124',
  inkMuted: '#5A6166', // 6.0:1 auf Weiß
  inkOnStone: '#F1F2EE',
  inkOnStoneMuted: '#A9B0B3', // 6.6:1 auf stone
  streak: '#D4AE4C', // Goldstrich auf dunklem Grund
  goldText: '#7A5B0F', // Gold als Text auf hellem Grund, 6.3:1
  goldTint: '#F6EED8',
  stable: '#2E7A54',
  stableOnStone: '#7FD3A6',
  warn: '#A4501A',
  warnTint: '#FBEBDD',
  focus: '#2F6FD6',
} as const;

export const font = {
  regular: 'Archivo_400Regular',
  medium: 'Archivo_500Medium',
  semibold: 'Archivo_600SemiBold',
  bold: 'Archivo_700Bold',
  black: 'Archivo_800ExtraBold',
} as const;

/** Typografische Skala (Verhältnis ~1,25), Zeilenhöhen auf 4er-Raster. */
export const type = {
  readout: { fontFamily: font.black, fontSize: 64, lineHeight: 68, letterSpacing: -1.5 },
  display: { fontFamily: font.bold, fontSize: 40, lineHeight: 44, letterSpacing: -0.8 },
  title: { fontFamily: font.bold, fontSize: 26, lineHeight: 32, letterSpacing: -0.3 },
  heading: { fontFamily: font.semibold, fontSize: 19, lineHeight: 24 },
  body: { fontFamily: font.regular, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: font.semibold, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: font.medium, fontSize: 14, lineHeight: 20 },
  small: { fontFamily: font.regular, fontSize: 13, lineHeight: 18 },
} as const;

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

/** Radien nach Hierarchie: Flächen weich, Bedienelemente knapper, Stempel eckig wie Punzen. */
export const radius = { panel: 18, control: 12, stamp: 6, pill: 999 } as const;

/** Mindestgröße für Touch-Ziele an Ankaufstisch und Theke. */
export const touch = 52;

export const breakpoint = { wide: 900 } as const;

export const tabular = { fontVariant: ['tabular-nums' as const] };
