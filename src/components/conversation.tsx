import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { color, font } from '@/components/theme';
import { Avatar, Card, IconButton, T } from '@/components/ui';
import { visibleThreads } from '@/data/access';
import type { Thread } from '@/data/model';
import { prependNotice, useDemo } from '@/data/store';
import { dateTime, id, initials, now } from '@/data/time';

export function Conversation({ thread }: { thread: Thread }) {
  const privateChat = !!thread.propertyId;
  const { user, change, role, scope } = useDemo();
  const [text, setText] = useState('');
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  function send() {
    if (!text.trim()) return;
    const message = { id: id(), sender: user.name, text: text.trim(), at: now() };
    const sent = change(data => {
      if (!visibleThreads(data, role, scope, privateChat).some(item => item.id === thread.id)) return 'Esta conversación ya no está disponible.';
      const updated = { ...data, threads: data.threads.map(item => item.id === thread.id ? { ...item, messages: [...item.messages, message] } : item) };
      if (!privateChat) return updated;
      return prependNotice(updated, {
        id: id(), scope, title: role === 'admin' ? 'Mensaje de administración' : `Mensaje de ${user.name}`, text: message.text,
        at: message.at, feature: 'private-chat', targetId: thread.id, propertyId: thread.propertyId, readBy: [role],
      });
    });
    if (sent) setText('');
  }
  return <Card>
    <ScrollView ref={list} nestedScrollEnabled keyboardShouldPersistTaps="handled" onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
      style={styles.history} contentContainerStyle={styles.messages}>
      {!thread.messages.length && <T tint={color.muted}>Envía el primer mensaje de la conversación.</T>}
      {thread.messages.map(message => {
        const mine = message.sender === user.name;
        return <View key={message.id} style={[styles.messageRow, mine && { justifyContent: 'flex-end' }]}>
          {!mine && <Avatar label={initials(message.sender)} size={29} />}
          <View style={[styles.bubble, mine && styles.mine]}>
            {!mine && <T variant="small" tint={color.green}>{message.sender}</T>}
            <T>{message.text}</T>
            <T variant="small" tint={color.subtle} style={{ fontSize: 10, textAlign: 'right' }}>{dateTime(message.at)}</T>
          </View>
        </View>;
      })}
    </ScrollView>
    <View style={styles.compose}>
      <TextInput accessibilityLabel="Escribir mensaje" style={styles.input} placeholder="Escribe un mensaje…"
        placeholderTextColor={color.subtle} value={text} onChangeText={setText} maxLength={2000}
        returnKeyType="send" onSubmitEditing={send} />
      <IconButton label="Enviar mensaje" icon="send" onPress={send} />
    </View>
  </Card>;
}

const styles = StyleSheet.create({
  history: { maxHeight: 470, backgroundColor: '#EFF3EA' },
  messages: { minHeight: 220, padding: 14, gap: 10 },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  bubble: { maxWidth: '84%', borderRadius: 12, backgroundColor: color.white, padding: 9, gap: 1, borderWidth: 1, borderColor: color.line },
  mine: { backgroundColor: '#DDEDD7', borderColor: '#CEE2C6' },
  compose: { padding: 10, flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, borderColor: color.line },
  input: { flex: 1, minHeight: 43, borderRadius: 9, paddingHorizontal: 10, backgroundColor: color.background, color: color.text, fontFamily: font.medium, fontSize: 14 },
});
