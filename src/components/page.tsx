import type { PropsWithChildren, ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import type { Feature } from '@/data/model';
import { menu } from '@/data/catalog';
import { color } from './theme';
import { T } from './ui';

export function Page({ children }: PropsWithChildren) {
  const { width } = useWindowDimensions();
  const wide = width >= 1000;
  return <ScrollView contentInsetAdjustmentBehavior="automatic" automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" style={{ flex: 1 }} contentContainerStyle={[styles.scroll, wide && styles.wide]}>
    <View style={styles.inner}>{children}</View>
  </ScrollView>;
}

export function PageTitle({ feature, title, detail, action }: { feature?: Feature; title?: string; detail?: string; action?: ReactNode }) {
  const config = feature ? menu[feature] : null;
  const { width } = useWindowDimensions();
  const nativeTitle = Platform.OS === 'ios' && width < 1000 && feature === 'calendar';
  return <View style={styles.title}>
    <View style={{ flex: 1, minWidth: 200, gap: 5 }}>
      {!nativeTitle && <T variant="heading" accessibilityRole="header">{title ?? config?.title}</T>}
      {(detail ?? config?.detail) && <T tint={color.muted}>{detail ?? config?.detail}</T>}
    </View>
    {action}
  </View>;
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 17, paddingTop: 21, paddingBottom: 29, flexGrow: 1 },
  wide: { paddingHorizontal: 34, paddingTop: 29, paddingBottom: 36 },
  inner: { width: '100%', maxWidth: 1310, alignSelf: 'center', gap: 21 },
  title: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 11 },
});
