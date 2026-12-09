import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { color, font, radius } from '@/theme/tokens';
import { Txt } from './txt';

/**
 * Auswahlknopf in Form einer Punze (Feingehaltsstempel): doppelte Kontur, eckig.
 * Ausgewählt wird er zum Probierstein mit Goldstrich.
 */
export function Stamp({ label, selected, onPress, wide, minWidth }: { label: string; selected: boolean; onPress: () => void; wide?: boolean; minWidth?: number }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed, focused }: { pressed: boolean; focused?: boolean }) => [
        styles.outer,
        wide && styles.wide,
        minWidth ? { minWidth } : null,
        selected && styles.outerSelected,
        pressed && { opacity: 0.85 },
        focused && styles.focused,
      ]}
    >
      <View style={[styles.inner, selected && styles.innerSelected]}>
        <Txt style={[styles.text, wide && styles.textWide, { color: selected ? color.inkOnStone : color.ink }]}>{label}</Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: { minWidth: 72, minHeight: 56, padding: 3, borderRadius: radius.stamp + 3, borderWidth: 1.5, borderColor: color.lineStrong, backgroundColor: color.surface },
  wide: { minWidth: 0 },
  outerSelected: { borderColor: color.stone, backgroundColor: color.stone },
  inner: { flex: 1, borderRadius: radius.stamp, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  innerSelected: { borderColor: color.streak },
  text: { fontFamily: font.bold, fontSize: 20, letterSpacing: 0.5, fontVariant: ['tabular-nums'] },
  textWide: { fontFamily: font.semibold, fontSize: 16, letterSpacing: 0 },
  focused: { outlineWidth: 3, outlineColor: color.focus, outlineStyle: 'solid', outlineOffset: 2 } as ViewStyle,
});
