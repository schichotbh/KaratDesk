import { StyleSheet, View } from 'react-native';
import { formatNumber2 } from '@/domain/format';
import type { ScaleState } from '@/scale/connection';
import { color, font, radius, space, tabular, type as t } from '@/theme/tokens';
import { Button } from './button';
import { Txt } from './txt';

interface Props {
  state: ScaleState;
  demo: boolean;
  hardwareSupported: boolean;
  onConnect(): void;
  onConnectDemo(): void;
  onTake(grams: number): void;
  onTare(): void;
  compact?: boolean;
}

/** Waagenanzeige als Probierstein: dunkle Fläche, große Ziffern, Goldstrich bei stabilem Gewicht. */
export function ScaleReadout({ state, demo, hardwareSupported, onConnect, onConnectDemo, onTake, onTare, compact }: Props) {
  const reading = state.kind === 'connected' ? state.reading : null;
  const stable = reading?.status === 'stable';
  const canTake = !!reading && stable && reading.grams > 0;

  let status = 'Keine Waage verbunden';
  let statusColor: string = color.inkOnStoneMuted;
  if (state.kind === 'connecting') status = 'Verbinde …';
  if (state.kind === 'error' || state.kind === 'unsupported') { status = state.kind === 'error' ? state.message : state.reason; statusColor = '#F0B88F'; }
  if (reading) {
    status = reading.status === 'stable' ? 'Stabil' : reading.status === 'unstable' ? 'Wiegt …' : reading.status === 'overload' ? 'Überlast' : 'Unterlast';
    statusColor = stable ? color.stableOnStone : color.inkOnStoneMuted;
    if (demo) status += ' · Demo-Waage';
  }

  return (
    <View style={[styles.stone, compact && styles.stoneCompact]}>
      <View style={styles.row}>
        <View accessibilityLiveRegion="polite" style={{ flexShrink: 1 }}>
          <Txt style={[t.label, { color: statusColor }]}>{status}</Txt>
          <View style={styles.weightRow}>
            <Txt style={[t.readout, tabular, compact && styles.readoutCompact, { color: reading ? color.inkOnStone : color.inkOnStoneMuted }]}>
              {reading ? formatNumber2(reading.grams) : '–,––'}
            </Txt>
            <Txt style={[styles.unit, compact && { fontSize: 20 }]}>g</Txt>
          </View>
        </View>
        <View style={styles.actions}>
          {state.kind === 'connected' ? (
            <>
              <Button label="Gewicht übernehmen" kind="gold" disabled={!canTake} onPress={() => reading && onTake(reading.grams)} />
              <Button label="Tara" kind="onStone" onPress={onTare} />
            </>
          ) : (
            <>
              {hardwareSupported ? <Button label="Waage verbinden" kind="gold" onPress={onConnect} /> : null}
              <Button label="Demo-Waage" kind="onStone" onPress={onConnectDemo} />
            </>
          )}
        </View>
      </View>
      <View style={[styles.streak, { opacity: stable ? 1 : 0.18 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  stone: { backgroundColor: color.stone, borderRadius: radius.panel, paddingHorizontal: space.xl, paddingTop: space.l, paddingBottom: space.xl, gap: space.m, overflow: 'hidden' },
  stoneCompact: { paddingHorizontal: space.l },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: space.l },
  weightRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  readoutCompact: { fontSize: 48, lineHeight: 52 },
  unit: { fontFamily: font.semibold, fontSize: 26, color: color.inkOnStoneMuted },
  actions: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  streak: { height: 4, borderRadius: 2, backgroundColor: color.streak, width: '42%', transform: [{ skewX: '-20deg' }] },
});
