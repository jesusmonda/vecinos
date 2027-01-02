import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps, PropsWithChildren, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextProps, type ViewStyle } from 'react-native';
import { color, font } from './theme';

export function Icon({ name, size = 20, tint = color.text }: { name: string; size?: number; tint?: string }) {
  return <Feather name={name as ComponentProps<typeof Feather>['name']} size={size} color={tint} accessible={false} aria-hidden />;
}

export function T({ variant = 'body', tint, style, ...props }: TextProps & { variant?: keyof typeof type; tint?: string }) {
  return <Text {...props} style={[{ color: tint ?? color.text }, type[variant], style]} />;
}

const type = StyleSheet.create({
  heading: { fontSize: 29, lineHeight: 37, letterSpacing: -0.85, fontFamily: font.heavy, fontWeight: '700' },
  section: { fontSize: 21, lineHeight: 28, letterSpacing: -0.45, fontFamily: font.heavy, fontWeight: '700' },
  title: { fontSize: 16, lineHeight: 22, fontFamily: font.bold, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 23, fontFamily: font.medium },
  small: { fontSize: 13, lineHeight: 19, fontFamily: font.semibold, fontWeight: '500' },
  label: { fontSize: 11, lineHeight: 16, letterSpacing: 0.9, fontFamily: font.heavy, fontWeight: '700' },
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

const iconTones: Record<string, Tone> = {
  'alert-triangle': 'red', tool: 'amber', 'credit-card': 'amber', 'pie-chart': 'amber',
  calendar: 'purple', users: 'purple', 'bar-chart-2': 'purple', 'message-circle': 'purple',
  folder: 'blue', 'file-text': 'blue', phone: 'blue', briefcase: 'blue', grid: 'blue',
};

export function IconTile({ icon, tone, size = 40 }: { icon: string; tone?: Tone; size?: number }) {
  const [backgroundColor, tint] = tones[tone ?? iconTones[icon] ?? 'green'];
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
export function Button({ label, onPress, icon, variant = 'solid', disabled, style }: ButtonProps) {
  const tint = variant === 'solid' ? color.white : variant === 'danger' ? color.redInk : color.green;
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button, variant === 'solid' && styles.buttonSolid,
      variant === 'outline' && styles.buttonOutline, variant === 'danger' && styles.buttonDanger,
      disabled && styles.buttonDisabled, pressed && styles.buttonPressed, style]}>
    {icon && <Icon name={icon} tint={tint} size={16} />}
    <T variant="small" tint={tint} style={styles.buttonLabel}>{label}</T>
  </Pressable>;
}

export function IconButton({ icon, label, onPress, badge }: { icon: string; label: string; onPress: () => void; badge?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
    style={({ pressed }) => [styles.iconButton, pressed && styles.buttonPressed]}>
    <Icon name={icon} size={20} tint={color.green} />
    {badge && <View pointerEvents="none" style={styles.iconBadge} />}
  </Pressable>;
}

export function Card({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={style}>{children}</View>;
}

export function Row({ icon, tone, title, detail, detailIcon, preview, end, onPress }: {
  icon: string; tone?: Tone; title: string; detail?: string; detailIcon?: string; preview?: string; end?: ReactNode; onPress?: () => void;
}) {
  const contents = <>
    <IconTile icon={icon} tone={tone} />
    <View style={{ flex: 1, gap: 2 }}>
      <T variant="title">{title}</T>
      {preview ? <T numberOfLines={2} tint={color.muted}>{preview}</T> : null}
      {detail ? <View style={styles.rowDetail}>
        {detailIcon && <Icon name={detailIcon} size={13} tint={color.subtle} />}
        <T variant="small" tint={color.muted} style={{ flexShrink: 1 }}>{detail}</T>
      </View> : null}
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
  button: { minHeight: 44, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14 },
  buttonSolid: { backgroundColor: color.green },
  buttonOutline: { backgroundColor: color.white, borderWidth: 1, borderColor: color.line },
  buttonDanger: { backgroundColor: color.red },
  buttonDisabled: { opacity: 0.45 },
  buttonPressed: { opacity: 0.7 },
  buttonLabel: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: color.background },
  iconBadge: { position: 'absolute', right: 4, top: 4, width: 8, height: 8, borderRadius: 4, backgroundColor: color.redInk },
  iconTile: { borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  badge: { borderRadius: 50, alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3 },
  row: { minHeight: 64, paddingVertical: 12, paddingHorizontal: 2, flexDirection: 'row', alignItems: 'center', gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  rowDetail: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  hover: { backgroundColor: color.background },
  empty: { padding: 28, gap: 9, alignItems: 'center' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' },
});
