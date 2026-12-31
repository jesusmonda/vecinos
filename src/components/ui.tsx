import Feather from '@expo/vector-icons/Feather';
import { Button as NativeButton, Host as NativeHost } from '@expo/ui';
import { buttonStyle } from '@expo/ui/swift-ui/modifiers';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { type ComponentProps, type PropsWithChildren, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type StyleProp, type TextProps, type ViewStyle } from 'react-native';
import { color, font } from './theme';
import { NativeIconButton } from './native-icon-button';

type IconName = ComponentProps<typeof Feather>['name'];
export const hasLiquidGlass = isLiquidGlassAvailable();

export function GlassBackground({ tint }: { tint?: string }) {
  if (!hasLiquidGlass) return null;
  return <GlassView pointerEvents="none" glassEffectStyle="regular" tintColor={tint} style={[StyleSheet.absoluteFill, { borderRadius: 999 }]} />;
}
export function Icon({ name, size = 20, tint = color.text }: { name: string; size?: number; tint?: string }) {
  return <Feather name={name as IconName} size={size} color={tint} accessible={false} aria-hidden />;
}

export function T({ variant = 'body', tint, style, ...props }: TextProps & { variant?: keyof typeof type; tint?: string }) {
  return <Text {...props} style={[{ color: tint ?? color.text }, type[variant], style]} />;
}

const type = StyleSheet.create({
  display: { fontSize: 41, lineHeight: 49, letterSpacing: -1.65, fontFamily: font.heavy },
  heading: { fontSize: 29, lineHeight: 37, letterSpacing: -0.85, fontFamily: font.heavy },
  section: { fontSize: 20, lineHeight: 26, letterSpacing: -0.45, fontFamily: font.heavy },
  title: { fontSize: 15, lineHeight: 21, fontFamily: font.bold },
  body: { fontSize: 14, lineHeight: 22, fontFamily: font.medium },
  small: { fontSize: 12, lineHeight: 18, fontFamily: font.semibold },
  label: { fontSize: 11, lineHeight: 16, letterSpacing: 0.9, fontFamily: font.heavy },
});

export const tones = {
  green: [color.mint, color.green],
  purple: [color.purple, color.purpleInk],
  amber: [color.amber, color.amberInk],
  red: [color.red, color.redInk],
  blue: [color.blue, color.blueInk],
  neutral: [color.background, color.muted],
} as const;
export type Tone = keyof typeof tones;

export function IconTile({ icon, tone = 'green', size = 40 }: { icon: string; tone?: Tone; size?: number }) {
  const [backgroundColor, tint] = tones[tone];
  return <View style={[styles.iconTile, { width: size, height: size, backgroundColor }]}>
    <Icon name={icon} tint={tint} size={size >= 44 ? 22 : 18} />
  </View>;
}

export function Badge({ children, tone = 'green' }: PropsWithChildren<{ tone?: Tone }>) {
  const [backgroundColor, tint] = tones[tone];
  return <View style={[styles.badge, { backgroundColor }]}><T variant="small" tint={tint}>{children}</T></View>;
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  icon?: string;
  variant?: 'solid' | 'outline' | 'plain' | 'danger';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};
export function Button({ label, onPress, variant = 'solid', disabled, style }: ButtonProps) {
  const nativeVariant = variant === 'solid' ? 'filled' : variant === 'outline' ? 'outlined' : 'text';
  const iosStyle = variant === 'solid' ? 'glassProminent' : 'glass';
  return <NativeHost seedColor={variant === 'danger' ? color.redInk : color.green} style={[{ width: Math.min(300, Math.max(100, label.length * 9 + 40)), height: 48 }, style]}>
    <NativeButton label={label} onPress={onPress} disabled={disabled} variant={nativeVariant}
      modifiers={Platform.OS === 'ios' && hasLiquidGlass ? [buttonStyle(iosStyle)] : undefined} />
  </NativeHost>;
}

export function IconButton({ icon, label, onPress, badge }: { icon: string; label: string; onPress: () => void; badge?: boolean }) {
  return <NativeIconButton icon={icon} label={label} onPress={onPress} badge={badge} />;
}

export function Card({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Row({ icon, tone, title, detail, end, onPress }: {
  icon: string; tone?: Tone; title: string; detail?: string; end?: ReactNode; onPress?: () => void;
}) {
  const contents = <>
    <IconTile icon={icon} tone={tone} />
    <View style={{ flex: 1, gap: 2 }}>
      <T variant="title">{title}</T>
      {detail ? <T variant="small" tint={color.muted}>{detail}</T> : null}
    </View>
    {end}
    {onPress && <Icon name="chevron-right" size={17} tint={color.subtle} />}
  </>;
  if (!onPress) return <View style={styles.row}>{contents}</View>;
  return <Pressable accessibilityRole="button" accessibilityLabel={detail ? `${title}, ${detail}` : title} onPress={onPress}
    style={({ pressed }) => [styles.row, pressed && styles.hover]}>{contents}</Pressable>;
}

export function Empty({ title, detail, icon = 'inbox' }: { title: string; detail?: string; icon?: string }) {
  return <Card style={styles.empty}>
    <IconTile icon={icon} tone="neutral" size={48} />
    <T variant="section" style={{ textAlign: 'center' }}>{title}</T>
    {!!detail && <T tint={color.muted} style={{ textAlign: 'center' }}>{detail}</T>}
  </Card>;
}

export function Avatar({ label, tint = color.green, size = 36 }: { label: string; tint?: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: color.mint }}>
    <T variant="small" tint={tint}>{label}</T>
  </View>;
}

export function Rule() {
  return <View style={{ height: 1, backgroundColor: color.line }} />;
}

export function Section({ title, action, children }: PropsWithChildren<{ title: string; action?: ReactNode }>) {
  return <View style={{ gap: 13 }}>
    <View style={styles.sectionHeading}><T variant="section" accessibilityRole="header">{title}</T>{action}</View>
    {children}
  </View>;
}

const styles = StyleSheet.create({
  iconTile: { borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  badge: { borderRadius: 50, alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3 },
  card: { backgroundColor: color.white, borderColor: color.line, borderWidth: 1, borderRadius: 17, overflow: 'hidden' },
  row: { minHeight: 65, paddingVertical: 11, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', gap: 12 },
  hover: { backgroundColor: color.background },
  empty: { padding: 28, gap: 9, alignItems: 'center' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' },
});
