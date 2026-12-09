import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Link } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBar } from '@/components/app-bar';
import { Button } from '@/components/button';
import { Txt } from '@/components/txt';
import { formatEuro } from '@/domain/format';
import { usePurchase } from '@/state/purchase';
import { breakpoint, color, font, space, tabular } from '@/theme/tokens';
import { PositionForm } from './position-form';
import { PositionList } from './position-list';

export function AnkaufScreen() {
  const { width } = useWindowDimensions();
  const wide = width >= breakpoint.wide;
  const { spot, spotIsDemo, positions, totals } = usePurchase();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <AppBar spot={spot} isDemo={spotIsDemo} compact={!wide} />
      {wide ? (
        <View style={styles.split}>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.formCol} keyboardShouldPersistTaps="handled">
            <PositionForm compact={false} />
          </ScrollView>
          <View style={styles.listCol}>
            <PositionList />
          </View>
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.stack} keyboardShouldPersistTaps="handled">
            <PositionForm compact />
            <PositionList compact />
          </ScrollView>
          {positions.length ? (
            <View style={[styles.dock, { paddingBottom: insets.bottom + space.m }]}>
              <View style={{ flexShrink: 1 }}>
                <Txt variant="small" style={{ color: color.inkOnStoneMuted }}>{positions.length === 1 ? '1 Teil' : `${positions.length} Teile`}</Txt>
                <Txt style={[styles.dockSum, tabular]}>{formatEuro(totals.offerCents)}</Txt>
              </View>
              <Link href="/angebot" asChild>
                <Button label="Angebot zeigen" kind="gold" />
              </Link>
            </View>
          ) : null}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.paper },
  split: { flex: 1, flexDirection: 'row' },
  formCol: { padding: space.xl, paddingRight: space.l, maxWidth: 820 },
  listCol: { width: 420, padding: space.xl, paddingLeft: space.s },
  stack: { padding: space.l, gap: space.xl, paddingBottom: space.xxxl },
  dock: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.m, backgroundColor: color.stone, paddingHorizontal: space.l, paddingTop: space.m },
  dockSum: { fontFamily: font.bold, fontSize: 24, lineHeight: 28, color: color.inkOnStone },
});
