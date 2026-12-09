import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { color, font, radius, touch } from '@/theme/tokens';
import { Txt } from './txt';

export function Field({ label, suffix, hint, width, ...input }: TextInputProps & { label: string; suffix?: string; hint?: string; width?: number }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[{ gap: 6 }, width ? { width } : { flex: 1 }]}>
      <Txt variant="label" tone="inkMuted" nativeID={`lbl-${label}`}>{label}</Txt>
      <View style={[styles.box, focused && styles.boxFocused]}>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={color.inkMuted}
          {...input}
          onFocus={(e) => { setFocused(true); input.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); input.onBlur?.(e); }}
          style={styles.input}
        />
        {suffix ? <Txt variant="bodyStrong" tone="inkMuted" style={styles.suffix}>{suffix}</Txt> : null}
      </View>
      {hint ? <Txt variant="small" tone="inkMuted">{hint}</Txt> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { minHeight: touch, flexDirection: 'row', alignItems: 'center', backgroundColor: color.surface, borderWidth: 1.5, borderColor: color.lineStrong, borderRadius: radius.control },
  boxFocused: { borderColor: color.stone },
  input: { flex: 1, minWidth: 0, height: touch, paddingHorizontal: 14, fontFamily: font.semibold, fontSize: 20, color: color.ink, fontVariant: ['tabular-nums'], outlineStyle: 'none' } as never,
  suffix: { paddingRight: 14 },
});
