import { Redirect, router, useLocalSearchParams } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, View } from 'react-native';
import { Sheet } from '@/components/forms';
import { Page } from '@/components/page';
import { Icon, Row, T } from '@/components/ui';
import { color } from '@/components/theme';
import { communityThread, hasUnreadMessages, residenceName, unitLabel, visibleThreads } from '@/data/access';
import { useDemo } from '@/data/demo-context';
import { relativeTime } from '@/data/time';
import type { Message } from '@/data/model';

function ChatRow({ title, icon, message, mine, unread, onPress }: { title: string; icon?: string; message?: Message; mine: boolean; unread: boolean; onPress: () => void }) {
  const time = message ? relativeTime(message.at) : '';
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.chatRow, pressed && styles.pressed]}>
    {icon && <View style={styles.avatar}><Icon name={icon} size={24} tint={color.green} /></View>}
    <View style={styles.chatText}>
      <View style={styles.chatHeading}>
        <T variant="title" numberOfLines={1} style={{ flex: 1 }}>{title}</T>
        <T variant="small" tint={unread ? color.green : color.muted}>{time}</T>
      </View>
      <View style={styles.preview}>
        {mine && <MaterialCommunityIcons name="check-all" size={17} color={color.muted} accessibilityLabel="Mensaje enviado" />}
        <T variant="small" tint={color.muted} numberOfLines={1} style={{ flex: 1 }}>{message?.text ?? 'Sin mensajes todavía'}</T>
        {unread && <View accessibilityLabel="Mensajes sin leer" style={styles.unreadDot} />}
      </View>
    </View>
  </Pressable>;
}

export default function ChatsPageScreen() {
  const { data, properties, role, scope, user } = useDemo();
  const { target, compose } = useLocalSearchParams<{ target?: string; compose?: string }>();
  const choosing = compose === '1';
  const setChoosing = (open: boolean) => router.setParams({ compose: open ? '1' : '' });
  const group = communityThread(data, scope);
  const admin = visibleThreads(data, role, scope, true);
  const housingChats = admin.filter(thread => thread.messages.length > 0).map(thread => ({
    thread, property: properties.find(property => property.id === thread.propertyId),
  })).filter(item => item.property);
  const openPrivate = (target: string) => router.push({ pathname: '/chat-conversation', params: { target } });
  const openProperty = (propertyId: string) => {
    const existing = admin.find(thread => thread.propertyId === propertyId);
    if (existing) { openPrivate(existing.id); return; }
    router.push({ pathname: '/chat-conversation', params: { propertyId } });
  };
  function openAdministration() {
    const existing = housingChats[0]?.thread;
    if (existing) { openPrivate(existing.id); return; }
    const property = properties[0];
    if (!property) return;
    openProperty(property.id);
  }
  const conversations = [
    ...(group ? [{ id: group.id, title: residenceName(data, scope), icon: 'users', message: group.messages.at(-1), open: () => openThread(group.id) }] : []),
    ...(role === 'admin' ? housingChats.map(({ thread, property }) => ({
      id: thread.id, title: unitLabel(property!.label), icon: 'home', message: thread.messages.at(-1), open: () => openPrivate(thread.id),
    })) : properties.length ? [{
      id: 'administration', title: 'Administración', icon: 'briefcase',
      message: housingChats.flatMap(item => item.thread.messages).sort((a, b) => b.at.localeCompare(a.at))[0],
      open: openAdministration,
    }] : []),
  ].sort((a, b) => {
    if (a.id === group?.id) return -1;
    if (b.id === group?.id) return 1;
    return (b.message?.at ?? '').localeCompare(a.message?.at ?? '');
  });
  if (target && group?.id === target) {
    return <Redirect href={{ pathname: '/chat-conversation', params: { target } }} />;
  }

  function openThread(target: string) {
    router.push({ pathname: '/chat-conversation', params: { target } });
  }
  return <Page>
    <View>
      {conversations.map(item => <ChatRow key={item.id} title={item.title} icon={item.icon} message={item.message}
        mine={item.message?.sender === user.name}
        unread={item.id === 'administration'
          ? housingChats.some(({ thread }) => hasUnreadMessages(thread, role))
          : [group, ...housingChats.map(({ thread }) => thread)].some(thread => thread?.id === item.id && hasUnreadMessages(thread, role))}
        onPress={item.open} />)}
    </View>
    {choosing && <Sheet title="Nuevo chat" close={() => setChoosing(false)}>
      <View>
        {role === 'admin' ? properties.map(property => <Row key={property.id} icon="home" title={unitLabel(property.label)}
          onPress={() => {
            setChoosing(false);
            openProperty(property.id);
          }} />) : <Row icon="briefcase" tone="blue" title="Administración"
            onPress={() => { setChoosing(false); openAdministration(); }} />}
      </View>
    </Sheet>}
  </Page>;
}

const styles = StyleSheet.create({
  chatRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: color.mint, alignItems: 'center', justifyContent: 'center' },
  chatText: { flex: 1, gap: 3, paddingBottom: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: color.border },
  chatHeading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  preview: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: color.green },
  pressed: { opacity: 0.7 },
});
