import { Pressable, StyleSheet, View } from 'react-native';
import { Link } from 'expo-router';
import { Button } from '@/components/button';
import { Txt } from '@/components/txt';
import { formatEuro, formatGrams } from '@/domain/format';
import { usePurchase } from '@/state/purchase';
import { color, font, radius, space, tabular, type as t } from '@/theme/tokens';

/** Positionen als Ankaufsbon: was der Kunde später sieht, plus deine internen Zahlen in Gold. */
export function PositionList({ compact = false }: { compact?: boolean }) {
  const { positions, remove, totals } = usePurchase();
  return (
    <View style={styles.bon}>
      <View style={styles.head}>
        <Txt variant="title">Positionen</Txt>
        <Txt variant="label" tone="inkMuted">{positions.length === 1 ? '1 Teil' : `${positions.length} Teile`}</Txt>
      </View>
      <View style={styles.rows}>
        {positions.length === 0 ? (
          <Txt tone="inkMuted" style={styles.empty}>Noch nichts erfasst. Wähle links aus, was der Kunde mitgebracht hat, und lege es auf die Waage.</Txt>
        ) : (
          positions.map((p) => (
            <View key={p.id} style={styles.row}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Txt variant="bodyStrong">{p.title}</Txt>
                <Txt variant="small" tone="inkMuted">{p.detail}</Txt>
                {p.input.kind !== 'fixed' ? (
                  <Txt variant="small" tone="goldText">
                    Schmelzwert {formatEuro(p.result.meltValueCents)} · Abschlag {p.input.discountPercent} %
                  </Txt>
                ) : null}
              </View>
              <View style={styles.right}>
                <Txt style={[t.heading, tabular]}>{formatEuro(p.result.offerCents)}</Txt>
                <Pressable accessibilityRole="button" accessibilityLabel={`${p.title} entfernen`} onPress={() => remove(p.id)} hitSlop={10}>
                  <Txt variant="small" tone="inkMuted" style={styles.remove}>Entfernen</Txt>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </View>
      <View style={styles.foot}>
        <View style={styles.sumRow}>
          <Txt variant="label" tone="inkMuted">Summe Angebot</Txt>
          <Txt style={[t.display, tabular]}>{formatEuro(totals.offerCents)}</Txt>
        </View>
        {positions.length ? (
          <Txt variant="small" tone="goldText">
            Schmelzwert {formatEuro(totals.meltValueCents)} · Rohertrag {formatEuro(totals.marginCents)} · Feingold {formatGrams(totals.fineGoldGrams)}
          </Txt>
        ) : null}
        {compact ? null : (
          <Link href="/angebot" asChild disabled={!positions.length}>
            <Button label="Angebot dem Kunden zeigen" size="l" disabled={!positions.length} />
          </Link>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bon: { flex: 1, backgroundColor: color.surface, borderRadius: radius.panel, borderWidth: 1, borderColor: color.line, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', padding: space.xl, paddingBottom: space.m },
  rows: { flex: 1, paddingHorizontal: space.xl },
  empty: { paddingVertical: space.l, maxWidth: 340 },
  row: { flexDirection: 'row', gap: space.m, paddingVertical: space.m, borderBottomWidth: 1, borderBottomColor: color.line, borderStyle: 'dashed' },
  right: { alignItems: 'flex-end', gap: 2 },
  remove: { textDecorationLine: 'underline', fontFamily: font.medium },
  foot: { gap: space.m, padding: space.xl, borderTopWidth: 1, borderTopColor: color.line, backgroundColor: '#FAFBF9' },
  sumRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space.m, flexWrap: 'wrap' },
});
