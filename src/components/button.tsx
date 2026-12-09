import { Pressable, StyleSheet, type PressableProps, type ViewStyle } from 'react-native';
import { color, font, radius, touch } from '@/theme/tokens';
import { Txt } from './txt';

type Kind = 'primary' | 'secondary' | 'quiet' | 'gold' | 'onStone';

const LABEL: Record<Kind, string> = { primary: color.inkOnStone, secondary: color.ink, quiet: color.ink, gold: color.stone, onStone: color.inkOnStone };

export function Button({ label, kind = 'primary', size = 'm', style, disabled, ...rest }: Omit<PressableProps, 'style'> & { label: string; kind?: Kind; size?: 'm' | 'l'; style?: ViewStyle }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      {...rest}
      style={({ pressed, focused }: { pressed: boolean; focused?: boolean }) => [
        styles.base,
        size === 'l' && styles.large,
        styles[kind],
        pressed && styles.pressed,
        focused && styles.focused,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Txt style={[styles.label, size === 'l' && styles.labelLarge, { color: LABEL[kind] }]}>{label}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: touch, paddingHorizontal: 22, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'transparent' },
  large: { minHeight: 64, paddingHorizontal: 28 },
  primary: { backgroundColor: color.stone },
  secondary: { backgroundColor: color.surface, borderColor: color.lineStrong },
  quiet: { backgroundColor: 'transparent', paddingHorizontal: 12 },
  gold: { backgroundColor: color.streak },
  onStone: { backgroundColor: color.stoneRaised, borderColor: '#454B50' },
  pressed: { opacity: 0.85, transform: [{ scale: 0.985 }] },
  focused: { outlineWidth: 3, outlineColor: color.focus, outlineStyle: 'solid', outlineOffset: 2 } as ViewStyle,
  disabled: { opacity: 0.38 },
  label: { fontFamily: font.semibold, fontSize: 17, lineHeight: 22 },
  labelLarge: { fontSize: 19 },
});
