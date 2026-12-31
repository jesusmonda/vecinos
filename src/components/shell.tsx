import { router, usePathname } from 'expo-router';
import { useState, type PropsWithChildren } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { canAccess, isGlobal, visibleNotices, visibleScopes } from '@/data/access';
import { menu, menuGroups } from '@/data/catalog';
import type { Feature, Scope } from '@/data/model';
import { useDemo } from '@/data/store';
import { CreateCommunity } from './create-community';
import { Sheet } from './forms';
import { go } from './navigation';
import { color } from './theme';
import { Avatar, Button, GlassBackground, hasLiquidGlass, Icon, IconButton, IconTile, Row, T } from './ui';

function Brand({ header = false }: { header?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel="Ir a inicio" onPress={() => router.navigate('/')} style={[styles.brand, header && { alignSelf: 'center' }]}>
    <View style={styles.brandMark}><Icon name="home" size={21} tint={color.white} /></View>
    <T variant="heading" style={{ fontSize: 26, lineHeight: 34, letterSpacing: -1.35 }}>patio<T variant="heading" tint="#71A56A" style={{ fontSize: 26 }}>.</T></T>
  </Pressable>;
}

function CommunityPicker({ onPress }: { onPress: () => void }) {
  const { community, scope } = useDemo();
  return <Pressable accessibilityRole="button" accessibilityLabel="Cambiar comunidad" onPress={onPress}
    style={({ pressed }) => [styles.community, hasLiquidGlass && { backgroundColor: 'transparent', borderWidth: 0, borderRadius: 999 }, !hasLiquidGlass && pressed && { backgroundColor: color.mint }]}>
    <GlassBackground />
    <IconTile icon={isGlobal(scope) ? 'layers' : 'home'} size={34} />
    <View style={{ flex: 1 }}>
      <T variant="small" numberOfLines={1} style={{ color: color.text, fontSize: 12 }}>{community.name}</T>
      <T variant="small" tint={color.muted} numberOfLines={1} style={{ fontSize: 10 }}>{community.subtitle}</T>
    </View>
    <Icon name="chevron-down" tint={color.green} size={14} />
  </Pressable>;
}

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

function NavLink({ title, icon, active, onPress }: { title: string; icon: string; active: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected: active }} onPress={onPress}
    style={({ pressed }) => [styles.navLink, pressed && { backgroundColor: color.background }, active && styles.navActive]}>
    <Icon name={icon} size={17} tint={active ? color.green : color.muted} />
    <T variant="small" tint={active ? color.greenDark : color.muted} style={{ fontSize: 13 }}>{title}</T>
    {active && <View style={styles.activeDot} />}
  </Pressable>;
}

function Sidebar({ path, openScope }: { path: string; openScope: () => void }) {
  const { scope, user } = useDemo();
  return <View style={styles.sidebar}>
    <View style={styles.sidebarTop}><Brand /><CommunityPicker onPress={openScope} /></View>
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.navScroll} showsVerticalScrollIndicator={false}>
      <NavLink title="Inicio" icon="grid" active={!path} onPress={() => router.navigate('/')} />
      {menuGroups.map(group => <View key={group.name} style={styles.navGroup}>
        <T variant="label" tint={color.subtle} style={styles.groupLabel}>{group.name}</T>
        {group.keys.filter(key => canAccess(key, scope)).map(key => (
          <NavLink key={key} title={menu[key].title} icon={menu[key].icon} active={path === key} onPress={() => go(key)} />
        ))}
      </View>)}
    </ScrollView>
    <View style={styles.sidebarBottom}>
      <Pressable accessibilityRole="button" onPress={() => go('assistant')} style={styles.assistantLink}>
        <Icon name="zap" size={17} tint={color.green} /><T variant="small" tint={color.green}>Asistente de Patio</T>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Perfil y cambiar rol" onPress={() => router.navigate('/profile')} style={styles.profile}>
        <Avatar label={user.initials} />
        <View style={{ flex: 1 }}>
          <T variant="small" style={{ color: color.text }}>{user.name}</T>
          <T variant="small" tint={color.subtle} style={{ fontSize: 10 }}>{user.label} · Cambiar rol</T>
        </View>
        <Icon name="repeat" size={15} tint={color.subtle} />
      </Pressable>
    </View>
  </View>;
}

export function HeaderActions() {
  const { data, scope, role, user } = useDemo();
  const unread = visibleNotices(data, role, scope).some(notice => !notice.readBy.includes(role));
  return <View style={styles.headerRight}>
    <IconButton icon="bell" label="Notificaciones" badge={unread} onPress={() => go('notifications')} />
    <Pressable accessibilityRole="button" accessibilityLabel="Perfil y cambiar rol" onPress={() => router.navigate('/profile')} style={{ padding: 2 }}>
      <Avatar label={user.initials} size={36} />
    </Pressable>
  </View>;
}

export function Shell({ children, openScope }: PropsWithChildren<{ openScope: () => void }>) {
  const { width } = useWindowDimensions();
  const desktop = width >= 1000;
  const path = usePathname().split('/').filter(Boolean).at(-1) ?? '';
  const { message } = useDemo();
  const title = path === 'profile' ? 'Perfil de demostración' : path === 'more' ? 'Más' : menu[path as Feature]?.title ?? 'Inicio';
  return <SafeAreaView style={styles.safe}>
    {desktop && <Sidebar path={path} openScope={openScope} />}
    <View style={styles.main}>
      {desktop && <View style={[styles.header, styles.headerWide]}>
        <View style={styles.crumb}>
          <Icon name="grid" size={17} tint={color.green} />
          <T variant="small" tint={color.muted}>Mi comunidad</T>
          <Icon name="chevron-right" size={14} tint={color.subtle} />
          <T variant="small">{title}</T>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.demoBadge}><View style={styles.demoDot} /><T variant="small" tint={color.muted}>Modo demo</T></View>
          <HeaderActions />
        </View>
      </View>}
      {children}
    </View>
    {message ? <View pointerEvents="none" style={[styles.toast, !desktop && { bottom: 76 }]}>
      <Icon name="info" size={16} tint={color.white} /><T accessibilityLiveRegion="polite" variant="small" tint={color.white} style={{ flexShrink: 1 }}>{message}</T>
    </View> : null}
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, flexDirection: 'row', backgroundColor: color.white },
  main: { flex: 1, backgroundColor: color.background },
  sidebar: { width: 244, backgroundColor: color.white, borderRightWidth: 1, borderColor: color.line },
  sidebarTop: { paddingHorizontal: 17, paddingTop: 21, paddingBottom: 15, gap: 23 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9, alignSelf: 'flex-start' },
  brandMark: { width: 38, height: 38, borderRadius: 11, backgroundColor: color.green, alignItems: 'center', justifyContent: 'center' },
  community: { minHeight: 56, flexDirection: 'row', gap: 8, alignItems: 'center', paddingHorizontal: 8, paddingVertical: 6, backgroundColor: color.background, borderWidth: 1, borderColor: color.line, borderRadius: 11 },
  communityOption: { borderWidth: 1, borderColor: color.line, borderRadius: 13, backgroundColor: color.white, overflow: 'hidden' },
  navScroll: { paddingHorizontal: 14, paddingBottom: 10, gap: 12 },
  navGroup: { gap: 1 },
  groupLabel: { paddingHorizontal: 10, paddingBottom: 4, paddingTop: 3, fontSize: 10 },
  navLink: { flexDirection: 'row', alignItems: 'center', gap: 11, minHeight: 36, paddingHorizontal: 10, borderRadius: 8 },
  navActive: { backgroundColor: color.mint },
  activeDot: { marginLeft: 'auto', width: 6, height: 6, borderRadius: 3, backgroundColor: color.green },
  sidebarBottom: { paddingHorizontal: 15, paddingVertical: 11, borderTopWidth: 1, borderColor: color.line, gap: 8 },
  assistantLink: { minHeight: 38, borderRadius: 9, paddingHorizontal: 10, backgroundColor: color.mint, flexDirection: 'row', alignItems: 'center', gap: 9 },
  profile: { minHeight: 46, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 3, gap: 8 },
  header: { minHeight: 65, justifyContent: 'space-between', paddingHorizontal: 17, flexDirection: 'row', alignItems: 'center', backgroundColor: color.white, gap: 10 },
  headerWide: { height: 67, borderBottomWidth: 1, borderColor: color.line, paddingHorizontal: 29 },
  crumb: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  demoBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: color.line, borderRadius: 30, marginRight: 4 },
  demoDot: { width: 6, height: 6, backgroundColor: '#73A15A', borderRadius: 3 },
  toast: { position: 'absolute', right: 15, bottom: 17, maxWidth: 340, paddingVertical: 11, paddingHorizontal: 15, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 8, zIndex: 30, backgroundColor: color.greenDark },
});
