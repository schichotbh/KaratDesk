import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatRate } from '@/domain/format';
import type { SpotPrices } from '@/domain/pricing';
import { color, font, space, tabular } from '@/theme/tokens';
import { Txt } from './txt';

export function AppBar({ spot, isDemo, compact }: { spot: SpotPrices; isDemo: boolean; compact: boolean }) {
  const insets = useSafeAreaInsets();
  const rates: [string, number][] = compact ? [['Gold', spot.gold]] : [['Gold', spot.gold], ['Silber', spot.silber], ['Platin', spot.platin]];
  return (
    <View style={[styles.bar, { paddingTop: insets.top + space.m }]}>
      <View style={styles.brand}>
        <Txt style={styles.word}>KaratDesk</Txt>
        <View style={styles.brandStreak} />
      </View>
      <View style={styles.rates} accessibilityLabel="Kurse in Euro je Gramm Feinmetall">
        {rates.map(([name, v], i) => (
          <View key={name} style={styles.rate}>
            <Txt style={styles.rateName}>{name}</Txt>
            <Txt style={[i === 0 ? styles.rateMain : styles.rateOther, tabular]}>{formatRate(v)}</Txt>
          </View>
        ))}
        <Txt style={styles.meta}>{isDemo ? 'Demo-Kurs\n€ je g fein' : '€ je g fein'}</Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: color.stone, paddingHorizontal: space.xl, paddingBottom: space.m, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.l },
  brand: { gap: 3 },
  word: { fontFamily: font.black, fontSize: 22, letterSpacing: -0.4, color: color.inkOnStone },
  brandStreak: { width: 28, height: 3, borderRadius: 2, backgroundColor: color.streak, transform: [{ skewX: '-20deg' }] },
  rates: { flexDirection: 'row', alignItems: 'center', gap: space.xl },
  rate: { alignItems: 'flex-end' },
  rateName: { fontFamily: font.medium, fontSize: 12, lineHeight: 16, color: color.inkOnStoneMuted },
  rateMain: { fontFamily: font.bold, fontSize: 24, lineHeight: 28, color: color.inkOnStone },
  rateOther: { fontFamily: font.semibold, fontSize: 17, lineHeight: 28, color: color.inkOnStone },
  meta: { fontFamily: font.regular, fontSize: 12, lineHeight: 15, color: color.inkOnStoneMuted },
});
