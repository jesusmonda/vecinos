import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Platform } from 'react-native';
import { menu } from '@/data/catalog';
import type { Feature } from '@/data/model';
import { color } from './theme';

export const nativeHeaderOptions = {
  headerTintColor: color.green,
  headerStyle: Platform.OS === 'android' ? { backgroundColor: color.background } : undefined,
  headerShadowVisible: Platform.OS === 'android' ? false : undefined,
  headerTitleStyle: { color: color.text },
  headerLargeTitleEnabled: Platform.OS === 'ios',
  headerLargeTitleStyle: { color: color.text },
  contentStyle: { backgroundColor: color.background },
};

export function screenTitle(path: string) {
  if (path === 'profile') return 'Perfil de demostración';
  if (path === 'more') return 'Más';
  return menu[path as Feature]?.title ?? 'Inicio';
}

export function go(feature: Feature, target?: string, from?: 'notifications') {
  router.navigate({ pathname: `/${feature}`, params: { target: target ?? '', from: from ?? '' } });
}

export function InlineBack() {
  const { inline } = useLocalSearchParams<{ inline?: string }>();
  if (inline !== '1') return null;
  return <>
    <Stack.Screen options={{ headerBackVisible: false }} />
    <Stack.Toolbar placement="left">
      <Stack.Toolbar.Button icon={Platform.OS === 'ios' ? 'chevron.left' : require('../../assets/back.xml')}
        accessibilityLabel="Volver a la lista" onPress={() => router.setParams({ target: '', inline: '' })} />
    </Stack.Toolbar>
  </>;
}

