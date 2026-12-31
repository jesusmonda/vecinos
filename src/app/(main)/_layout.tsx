import { router, Stack, usePathname } from 'expo-router';
import { useState } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { CommunitySheet, Shell } from '@/components/shell';
import { go } from '@/components/navigation';
import { color } from '@/components/theme';
import { isGlobal, visibleNotices } from '@/data/access';
import { menu, scopeFeatures } from '@/data/catalog';
import type { Feature } from '@/data/model';
import { useDemo } from '@/data/store';

export default function CommunityLayout() {
  const { scope, community, data, role } = useDemo();
  const [chooseScope, setChooseScope] = useState(false);
  const { width } = useWindowDimensions();
  const path = usePathname().split('/').filter(Boolean).at(-1) ?? '';
  const title = path === 'profile' ? 'Perfil de demostración' : path === 'more' ? 'Más' : menu[path as Feature]?.title ?? 'Inicio';
  const global = isGlobal(scope);
  const mobile = width < 1000;
  const unread = visibleNotices(data, role, scope).some(notice => !notice.readBy.includes(role));
  const icon = (ios: 'bell' | 'person.crop.circle' | 'building.2', android: number) =>
    Platform.OS === 'ios' ? ios : android;
  const screen = (name: string, root = false) => <Stack.Screen key={name} name={name}>
    {mobile && root && <Stack.Toolbar placement="left">
      <Stack.Toolbar.Button icon={icon('building.2', require('../../../assets/community.xml'))} accessibilityLabel={`Cambiar comunidad. Actual: ${community.name}`} onPress={() => setChooseScope(true)} />
    </Stack.Toolbar>}
    {mobile && <Stack.Toolbar placement="right">
      <Stack.Toolbar.Button icon={icon('bell', require('../../../assets/notifications.xml'))} accessibilityLabel={unread ? 'Notificaciones, hay avisos sin leer' : 'Notificaciones'} onPress={() => go('notifications')}>
        {unread && <Stack.Toolbar.Badge>•</Stack.Toolbar.Badge>}
      </Stack.Toolbar.Button>
      <Stack.Toolbar.Button icon={icon('person.crop.circle', require('../../../assets/profile.xml'))} accessibilityLabel="Perfil y cambiar rol" onPress={() => router.navigate('/profile')} />
    </Stack.Toolbar>}
  </Stack.Screen>;
  const ordinaryFeatures = (Object.keys(menu) as Feature[]).filter(name =>
    name !== 'calendar' && name !== 'chats' && !scopeFeatures.global.includes(name as 'reservations') && !scopeFeatures.block.includes(name as 'meetings' | 'polls' | 'receipts' | 'properties'));
  return <Shell openScope={() => setChooseScope(true)}>
    <Stack screenOptions={{ headerShown: mobile, title, headerTintColor: color.green, headerBackButtonDisplayMode: 'minimal', headerLargeTitleEnabled: Platform.OS === 'ios' && mobile && path === 'calendar', headerLargeTitleStyle: { color: color.text }, contentStyle: { backgroundColor: color.background } }}>
      {screen('(tabs)', true)}
      {ordinaryFeatures.map(name => screen(name))}
      {screen('profile')}
      <Stack.Protected guard={!global} redirectTo="(tabs)">
        {scopeFeatures.block.map(name => screen(name))}
      </Stack.Protected>
      <Stack.Protected guard={global} redirectTo="(tabs)">
        {scopeFeatures.global.map(name => screen(name))}
      </Stack.Protected>
    </Stack>
    {chooseScope && <CommunitySheet close={() => setChooseScope(false)} />}
  </Shell>;
}
