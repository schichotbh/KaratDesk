import { Text, type TextProps, type TextStyle } from 'react-native';
import { color, type as t } from '@/theme/tokens';

type Variant = keyof typeof t;

export function Txt({ variant = 'body', tone = 'ink', style, ...rest }: TextProps & { variant?: Variant; tone?: keyof typeof color }) {
  return <Text {...rest} style={[t[variant] as TextStyle, { color: color[tone] }, style]} />;
}
