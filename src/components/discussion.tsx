import { useState } from 'react';
import { View } from 'react-native';
import { Field } from '@/components/forms';
import { color } from '@/components/theme';
import { Avatar, Button, Card, Section, T } from '@/components/ui';
import type { Comment } from '@/data/model';
import { updateEntry, useDemo } from '@/data/store';
import { dateTime, id, initials, now } from '@/data/time';

export function Timeline({ comments, empty }: { comments: Comment[]; empty: string }) {
  if (!comments.length) return <T tint={color.muted}>{empty}</T>;
  return <View style={{ gap: 13 }}>
    {comments.map(comment => <View key={comment.id} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 9 }}>
      <Avatar label={initials(comment.author)} size={32} />
      <View style={{ flex: 1 }}>
        <T variant="title">{comment.author}</T>
        <T>{comment.text}</T>
        <T variant="small" tint={color.subtle}>{dateTime(comment.at)}</T>
      </View>
    </View>)}
  </View>;
}

export function Discussion({ collection, entryId, comments = [], allow = true }: {
  collection: 'meetings' | 'posts'; entryId: string; comments?: Comment[]; allow?: boolean;
}) {
  const { change, user } = useDemo();
  const [text, setText] = useState('');
  function publish() {
    if (!text.trim()) return;
    const comment = { id: id(), author: user.name, text: text.trim(), at: now() };
    change(data => updateEntry(data, collection, entryId, entry => ({ ...entry, comments: [...(entry.comments ?? []), comment] })));
    setText('');
  }
  return <Section title={collection === 'meetings' ? 'Preguntas sobre la junta' : 'Comentarios'}>
    <Card style={{ padding: 16, gap: 14 }}>
      <Timeline comments={comments} empty="Todavía no hay comentarios." />
      {allow && <>
        <Field label={collection === 'meetings' ? 'Escribe tu pregunta' : 'Escribe un comentario'} value={text} onChangeText={setText} multiline maxLength={1000} />
        <Button label="Enviar" icon="send" disabled={!text.trim()} onPress={publish} style={{ alignSelf: 'flex-start' }} />
      </>}
    </Card>
  </Section>;
}
