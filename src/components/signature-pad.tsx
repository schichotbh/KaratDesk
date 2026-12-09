import { useRef, useState } from 'react';
import { PanResponder, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { Signature } from '@/domain/receipt';
import { color, radius, space } from '@/theme/tokens';
import { Button } from './button';
import { Txt } from './txt';

/** Unterschriftsfeld für Finger, Stift und Maus. Liefert Vektorpfade für den Beleg. */
export function SignaturePad({ value, onChange }: { value: Signature | null; onChange: (s: Signature | null) => void }) {
  const [size, setSize] = useState({ width: 600, height: 200 });
  const [live, setLive] = useState('');
  const current = useRef('');
  const paths = value?.paths ?? [];
  const pathsRef = useRef(paths);
  pathsRef.current = paths;
  const sizeRef = useRef(size);
  sizeRef.current = size;

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        const { locationX: x, locationY: y } = e.nativeEvent;
        current.current = `M${x.toFixed(1)} ${y.toFixed(1)}`;
        setLive(current.current);
      },
      onPanResponderMove: (e) => {
        const { locationX: x, locationY: y } = e.nativeEvent;
        current.current += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
        setLive(current.current);
      },
      onPanResponderRelease: () => {
        const d = current.current.includes('L') ? current.current : `${current.current} l0.1 0.1`;
        current.current = '';
        setLive('');
        onChange({ ...sizeRef.current, paths: [...pathsRef.current, d] });
      },
    }),
  ).current;

  const onLayout = (e: LayoutChangeEvent) => setSize({ width: Math.round(e.nativeEvent.layout.width), height: Math.round(e.nativeEvent.layout.height) });

  return (
    <View style={{ gap: space.s }}>
      <View style={[styles.pad, paths.length ? styles.padSigned : null]} onLayout={onLayout} {...pan.panHandlers} accessibilityLabel="Unterschriftsfeld">
        <Svg width="100%" height="100%" pointerEvents="none">
          {paths.map((d, i) => <Path key={i} d={d} stroke={color.ink} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
          {live ? <Path d={live} stroke={color.ink} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
        </Svg>
        {!paths.length && !live ? (
          <View style={styles.hint} pointerEvents="none">
            <Txt variant="heading" tone="inkMuted">Hier unterschreiben</Txt>
          </View>
        ) : null}
        <View style={styles.baseline} pointerEvents="none" />
      </View>
      <View style={styles.row}>
        <Txt variant="small" tone="inkMuted">Mit der Unterschrift bestätigt der Kunde Verkauf und Eigentum.</Txt>
        <Button label="Löschen" kind="quiet" disabled={!paths.length} onPress={() => onChange(null)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { height: 200, backgroundColor: color.surface, borderRadius: radius.panel, borderWidth: 1.5, borderColor: color.lineStrong, borderStyle: 'dashed', overflow: 'hidden', touchAction: 'none', cursor: 'crosshair' } as never,
  padSigned: { borderStyle: 'solid', borderColor: color.stone },
  hint: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  baseline: { position: 'absolute', left: 32, right: 32, bottom: 44, height: 1, backgroundColor: color.line },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.m },
});
