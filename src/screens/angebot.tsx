import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/button';
import { Txt } from '@/components/txt';
import { formatEuro } from '@/domain/format';
import { usePurchase } from '@/state/purchase';
import { breakpoint, color, font, radius, space, tabular, type as t } from '@/theme/tokens';

/** Kundenansicht: nur Teil, Gewicht und Preis. Kein Kurs, kein Abschlag, keine Marge. */
export function AngebotScreen() {
  const { positions, totals, outcome, close, startNew } = usePurchase();
  const insets = useSafeAreaInsets();
  const wide = useWindowDimensions().width >= breakpoint.wide;

  if (outcome) {
    const accepted = outcome.kind === 'accepted';
    return (
      <View style={[styles.root, styles.center, { paddingTop: insets.top }]}>
        <View style={styles.result}>
          <View style={[styles.mark, { backgroundColor: accepted ? color.stable : color.inkMuted }]} />
          <Txt variant="title">{accepted ? 'Angebot angenommen' : 'Angebot abgelehnt'}</Txt>
          <Txt tone="inkMuted">
            {accepted
              ? `Weiter mit Ausweis, Unterschrift und Auszahlung von ${formatEuro(outcome.totals.offerCents)}. Dieser Schritt folgt im nächsten Ausbau.`
              : `Das Angebot über ${formatEuro(outcome.totals.offerCents)} bleibt gespeichert und zählt in die Abschlussquote.`}
          </Txt>
          <Button label="Neuen Ankauf beginnen" onPress={() => { startNew(); router.replace('/'); }} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={[styles.page, { paddingHorizontal: wide ? space.xxxl : space.l }]}>
        <View style={styles.sheet}>
          <Txt style={[t.display, wide && { fontSize: 48, lineHeight: 52 }]}>Ihr Angebot</Txt>
          <View>
            {positions.map((p) => (
              <View key={p.id} style={styles.row}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Txt style={styles.item}>{p.title}</Txt>
                  <Txt tone="inkMuted" style={styles.itemDetail}>{p.detail}</Txt>
                </View>
                <Txt style={[styles.item, tabular]}>{formatEuro(p.result.offerCents)}</Txt>
              </View>
            ))}
          </View>
          <View style={styles.total}>
            <Txt style={styles.totalLabel}>Gesamt</Txt>
            <Txt style={[styles.totalValue, tabular, !wide && { fontSize: 44, lineHeight: 48 }]}>{formatEuro(totals.offerCents)}</Txt>
          </View>
          <View style={[styles.choices, !wide && { flexDirection: 'column-reverse' }]}>
            <Button label="Ablehnen" kind="secondary" size="l" style={{ flex: 1 }} onPress={() => close('declined')} />
            <Button label="Angebot annehmen" size="l" style={{ flex: 1 }} onPress={() => close('accepted')} />
          </View>
        </View>
        <Button label="Zurück zur Erfassung" kind="quiet" onPress={() => router.back()} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.paper },
  center: { alignItems: 'center', justifyContent: 'center', padding: space.xl },
  page: { paddingVertical: space.xxl, alignItems: 'center', gap: space.l },
  sheet: { width: '100%', maxWidth: 760, backgroundColor: color.surface, borderRadius: radius.panel, borderWidth: 1, borderColor: color.line, padding: space.xxl, gap: space.xl },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: space.l, paddingVertical: space.l, borderBottomWidth: 1, borderBottomColor: color.line },
  item: { fontFamily: font.semibold, fontSize: 22, lineHeight: 28, color: color.ink },
  itemDetail: { fontSize: 17, lineHeight: 24 },
  total: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: space.m },
  totalLabel: { fontFamily: font.medium, fontSize: 22, color: color.inkMuted },
  totalValue: { fontFamily: font.black, fontSize: 64, lineHeight: 68, letterSpacing: -1.5, color: color.ink },
  choices: { flexDirection: 'row', gap: space.m },
  result: { width: '100%', maxWidth: 520, backgroundColor: color.surface, borderRadius: radius.panel, borderWidth: 1, borderColor: color.line, padding: space.xxl, gap: space.l, alignItems: 'flex-start' },
  mark: { width: 40, height: 5, borderRadius: 3, transform: [{ skewX: '-20deg' }] },
});
