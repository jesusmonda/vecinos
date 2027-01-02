import type { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { color } from './theme';
import { T } from './ui';

export function Page({ children }: PropsWithChildren) {
  return <ScrollView contentInsetAdjustmentBehavior="automatic" alwaysBounceVertical={false} bounces={false}
    automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" style={{ flex: 1, backgroundColor: color.background }}
    contentContainerStyle={styles.scroll}>
    <View style={styles.inner}>{children}</View>
  </ScrollView>;
}

export function PageTitle({ title, detail, action }: { title?: string; detail?: string; action?: ReactNode }) {
  if (!title && !detail && !action) return null;
  return <View style={styles.title}>
    {(title || detail) && <View style={{ flex: 1, minWidth: 200, gap: 5 }}>
      {title && <T variant="heading" accessibilityRole="header">{title}</T>}
      {detail && <T tint={color.muted}>{detail}</T>}
    </View>}
    {action}
  </View>;
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 17, paddingTop: 16, paddingBottom: 12 },
  inner: { width: '100%', maxWidth: 1310, alignSelf: 'center', gap: 21 },
  title: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 11 },
});
