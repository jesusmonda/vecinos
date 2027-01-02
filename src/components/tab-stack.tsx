import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Platform } from 'react-native';
import { visibleNotices } from '@/data/access';
import { useDemo } from '@/data/demo-context';
import { nativeHeaderOptions } from './navigation';
import { createHeaderAction, headerActions } from './header-actions';
import { CommunitySheet } from './shell';
import { color } from './theme';

export function TabStack({ title, newChat = false, newEvent = false }: { title: string; newChat?: boolean; newEvent?: boolean }) {
  const { community, data, role, scope } = useDemo();
  const [chooseScope, setChooseScope] = useState(false);
  const unread = visibleNotices(data, role, scope).some(notice => !notice.readBy.includes(role));

  return <>
    <Stack screenOptions={{ ...nativeHeaderOptions, title }}>
      <Stack.Screen name="index">
        {newChat ? <Stack.Toolbar placement="right" tintColor={color.green}>
          <Stack.Toolbar.Button tintColor={color.green} icon={Platform.OS === 'ios' ? 'plus' : require('../../assets/plus.xml')}
            accessibilityLabel="Nuevo chat" onPress={() => router.setParams({ compose: '1' })} />
        </Stack.Toolbar> : newEvent && role === 'admin'
          ? createHeaderAction('Añadir evento', () => router.setParams({ target: 'new' }))
          : headerActions(unread, { name: community.name, onPress: () => setChooseScope(true) })}
      </Stack.Screen>
    </Stack>
    {chooseScope && <CommunitySheet close={() => setChooseScope(false)} />}
  </>;
}
