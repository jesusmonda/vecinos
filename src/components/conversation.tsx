import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { useFocusEffect } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, font } from '@/components/theme';
import { Avatar, Icon, IconTile, T } from '@/components/ui';
import { houseAuthor, visibleProperties, visibleThreads } from '@/data/access';
import type { Property, Thread } from '@/data/model';
import type { ScreenState } from '@/data/use-screen-state';
import { relativeTime, id, initials, now } from '@/data/time';

export function ConversationHeader({ title, subtitle, icon }: { title: string; subtitle: string; icon?: string }) {
  const { width } = useWindowDimensions();
  return <View style={[styles.header, { width: Math.max(100, width - 110) }]}>
    {icon ? <IconTile icon={icon} size={36} /> : <Avatar label={initials(title)} size={36} />}
    <View style={styles.headerText}>
      <T variant="title" numberOfLines={1}>{title}</T>
      <T variant="small" tint={color.muted} numberOfLines={1}>{subtitle}</T>
    </View>
  </View>;
}

export function Conversation({ user, change, role, scope, houses, thread, expanded = false, draft = false }: { houses: Property[]; user: ScreenState['user']; change: ScreenState['change']; role: ScreenState['role']; scope: ScreenState['scope']; thread: Thread; expanded?: boolean; draft?: boolean }) {
  const insets = useSafeAreaInsets();
  const privateChat = !!thread.propertyId;
  const [text, setText] = useState('');
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const lastMessageId = thread.messages.at(-1)?.id;
  const alreadyRead = thread.readThrough?.[role];
  useFocusEffect(useCallback(() => {
    if (!lastMessageId || alreadyRead === lastMessageId) return;
    change(data => ({
      ...data,
      threads: data.threads.map(item => item.id === thread.id
        ? { ...item, readThrough: { ...item.readThrough, [role]: lastMessageId } } : item),
    }));
  }, [thread.id, lastMessageId, alreadyRead, role, change]));
  function send() {
    if (!text.trim()) return;
    const message = { id: id(), sender: user.name, text: text.trim(), at: now() };
    const sent = change(data => {
      const available = visibleThreads(data, role, scope, privateChat);
      if (draft && thread.propertyId && visibleProperties(data, role, scope).some(property => property.id === thread.propertyId)) {
        const existing = data.threads.find(item => item.scope === scope && item.propertyId === thread.propertyId);
        const threads = existing
          ? data.threads.map(item => item.id === existing.id ? { ...item, messages: [...item.messages, message] } : item)
          : [...data.threads, { ...thread, messages: [message] }];
        return { ...data, threads };
      }
      if (!available.some(item => item.id === thread.id)) return 'Esta conversación ya no está disponible.';
      return { ...data, threads: data.threads.map(item => item.id === thread.id ? { ...item, messages: [...item.messages, message] } : item) };
    });
    if (sent) setText('');
  }
  return <View style={[styles.container, expanded && styles.expanded]}>
    <ScrollView ref={list} nestedScrollEnabled bounces={false} alwaysBounceVertical={false} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
      style={[styles.history, expanded && styles.expandedHistory]} contentContainerStyle={styles.messages}>
      {!thread.messages.length && <T tint={color.muted}>Envía el primer mensaje de la conversación.</T>}
      {thread.messages.map(message => {
        const mine = message.sender === user.name;
        return <View key={message.id} style={[styles.messageRow, mine && { justifyContent: 'flex-end' }]}>
          <View style={[styles.bubble, mine && styles.mine]}>
            {!mine && !privateChat && !thread.participants && <T variant="small" tint={color.green}>{houseAuthor(message.sender, houses, thread.propertyId)}</T>}
            <T>{message.text}</T>
            <View style={styles.time}>
              <T variant="small" tint={color.muted} style={{ fontSize: 11 }}>{relativeTime(message.at)}</T>
              {mine && <MaterialCommunityIcons name="check-all" size={17} color={color.muted} accessibilityLabel="Mensaje enviado" />}
            </View>
          </View>
        </View>;
      })}
    </ScrollView>
    <View style={[styles.compose, expanded && { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <TextInput accessibilityLabel="Escribir mensaje" style={styles.input} placeholder="Escribe un mensaje…"
        placeholderTextColor={color.subtle} value={text} onChangeText={setText} maxLength={2000}
        returnKeyType="send" onSubmitEditing={send} />
      <Pressable accessibilityRole="button" accessibilityLabel="Enviar mensaje" onPress={send} style={styles.send}>
        <Icon name="send" size={19} tint={color.white} />
      </Pressable>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 9, flexShrink: 1 },
  headerText: { flexShrink: 1 },
  container: { borderRadius: 20, overflow: 'hidden', backgroundColor: color.background },
  expanded: { flex: 1, borderRadius: 0 },
  history: { flexGrow: 1, maxHeight: 470, backgroundColor: color.background },
  expandedHistory: { flex: 1, maxHeight: undefined },
  messages: { paddingHorizontal: 17, paddingVertical: 16, gap: 10 },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  bubble: { maxWidth: '84%', borderRadius: 16, borderTopLeftRadius: 5, borderWidth: 1, borderColor: color.border, backgroundColor: color.white, paddingHorizontal: 13, paddingVertical: 8, gap: 3 },
  mine: { backgroundColor: color.mint, borderColor: color.mint, borderTopLeftRadius: 16, borderTopRightRadius: 5 },
  time: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 3 },
  compose: { padding: 12, paddingHorizontal: 17, flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: color.background },
  input: { flex: 1, minHeight: 46, borderRadius: 14, borderWidth: 1, borderColor: color.border, paddingHorizontal: 14, backgroundColor: color.white, color: color.text, fontFamily: font.medium, fontSize: 15 },
  send: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: color.green },
});
