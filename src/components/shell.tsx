import { router } from 'expo-router';
import { useState, type PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { isGlobal, visibleScopes } from '@/data/access';
import type { Scope } from '@/data/model';
import { useDemo } from '@/data/demo-context';
import { CreateCommunity } from './create-community';
import { Sheet } from './forms';
import { color } from './theme';
import { Button, Icon, Row, T } from './ui';

export function CommunitySheet({ close }: { close: () => void }) {
  const { scope, data, role, setScope } = useDemo();
  const [creating, setCreating] = useState(false);
  const scopes = visibleScopes(data, role);
  function select(option: Scope) { setScope(option); close(); router.dismissTo('/'); }
  if (creating) return <CreateCommunity close={() => setCreating(false)} created={select} />;
  return <Sheet title="Cambiar comunidad" close={close}>
    {scopes.map(option => <View key={option} style={styles.communityOption}>
      <Row icon={isGlobal(option) ? 'layers' : 'home'} title={data.communities[option].name}
        detail={data.communities[option].subtitle}
        end={option === scope ? <Icon name="check-circle" tint={color.green} size={17} /> : null}
        onPress={() => select(option)} />
    </View>)}
    {role === 'admin' && <Button label="Crear comunidad" icon="plus" onPress={() => setCreating(true)} />}
  </Sheet>;
}


export function Shell({ children }: PropsWithChildren) {
  const { message } = useDemo();
  return <View style={styles.main}>
    {children}
    {message ? <View pointerEvents="none" style={styles.toast}>
      <Icon name="info" size={16} tint={color.white} /><T accessibilityLiveRegion="polite" variant="small" tint={color.white} style={{ flexShrink: 1 }}>{message}</T>
    </View> : null}
  </View>;
}

const styles = StyleSheet.create({
  main: { flex: 1, backgroundColor: color.background },
  communityOption: { borderWidth: 1, borderColor: color.line, borderRadius: 13, backgroundColor: color.white, overflow: 'hidden' },
  toast: { position: 'absolute', right: 15, bottom: 76, maxWidth: 340, paddingVertical: 11, paddingHorizontal: 15, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 8, zIndex: 30, backgroundColor: color.greenDark },
});
