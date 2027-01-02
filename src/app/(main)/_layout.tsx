import { router, Stack, useGlobalSearchParams, usePathname } from 'expo-router';
import { Shell } from '@/components/shell';
import { nativeHeaderOptions, screenTitle } from '@/components/navigation';
import { createHeaderAction, headerActions } from '@/components/header-actions';
import { canAccess, isGlobal, visibleNotices } from '@/data/access';
import { config } from '@/data/entries';
import { menu, scopeFeatures } from '@/data/catalog';
import type { Collection, Feature } from '@/data/model';
import { useDemo } from '@/data/demo-context';
import { color } from '@/components/theme';

export default function CommunityLayout() {
  const { scope, data, role, properties } = useDemo();
  const pathname = usePathname();
  const { from, target } = useGlobalSearchParams<{ from?: string; target?: string }>();
  const global = isGlobal(scope);
  const unread = visibleNotices(data, role, scope).some(notice => !notice.readBy.includes(role));
  const screen = (name: string) => {
    const openedFromNotification = pathname === `/${name}` && from === 'notifications' && !!target;
    const collection = Object.hasOwn(config, name) ? name as Collection : undefined;
    const canCreate = collection && collection !== 'events' && canAccess(collection, scope) &&
      (role === 'admin' || collection === 'posts' || collection === 'incidents');
    const otherCreate = name === 'contacts' && role === 'admin' ? 'Añadir contacto'
      : name === 'vehicles' && properties.length ? 'Registrar vehículo'
      : name === 'properties' && role === 'admin' ? 'Incorporar vivienda'
      : name === 'properties' && properties.length ? 'Invitar inquilino' : undefined;
    return <Stack.Screen key={name} name={name} options={{ title: screenTitle(name) }}>
      {openedFromNotification ? null : canCreate ? createHeaderAction(config[collection].create, () => router.setParams({ target: 'new' }))
        : otherCreate ? createHeaderAction(otherCreate, () => router.setParams({ create: '1' })) : headerActions(unread, undefined, name === 'notifications')}
    </Stack.Screen>;
  };
  const ordinaryFeatures = (Object.keys(menu) as Feature[]).filter(name =>
    name !== 'calendar' && name !== 'chats' && name !== 'subscription' && !scopeFeatures.global.includes(name as 'reservations') && !scopeFeatures.block.includes(name as 'meetings' | 'polls' | 'receipts' | 'properties'));
  return <Shell>
    <Stack screenOptions={{
      ...nativeHeaderOptions,
      headerLargeTitleEnabled: false,
      headerTitleAlign: 'left',
      headerBackButtonDisplayMode: 'minimal',
    }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      {ordinaryFeatures.map(name => screen(name))}
      {screen('profile')}
      <Stack.Screen name="notification-detail" options={{ title: 'Notificación' }} />
      <Stack.Screen name="chat-conversation" options={{ headerLargeTitleEnabled: false, headerTransparent: false, headerShadowVisible: false, headerStyle: { backgroundColor: color.background } }} />
      <Stack.Protected guard={role === 'admin'} redirectTo="(tabs)">
        {screen('subscription')}
      </Stack.Protected>
      <Stack.Protected guard={!global} redirectTo="(tabs)">
        {scopeFeatures.block.map(name => screen(name))}
      </Stack.Protected>
      <Stack.Protected guard={global} redirectTo="(tabs)">
        {scopeFeatures.global.map(name => screen(name))}
      </Stack.Protected>
    </Stack>
  </Shell>;
}
