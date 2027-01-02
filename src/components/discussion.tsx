import { useState } from 'react';
import { View } from 'react-native';
import { Field } from '@/components/forms';
import { color } from '@/components/theme';
import { Avatar, Button, Card, Section, T } from '@/components/ui';
import { houseAuthor } from '@/data/access';
import type { Comment, Property } from '@/data/model';
import { relativeTime, initials } from '@/data/time';

export function Timeline({ comments, empty, houses }: { comments: Comment[]; empty: string; houses: Property[] }) {
  if (!comments.length) return <T tint={color.muted}>{empty}</T>;
  return <View style={{ gap: 13 }}>
    {comments.map(comment => <View key={comment.id} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 9 }}>
      <Avatar label={initials(houseAuthor(comment.author, houses))} size={32} />
      <View style={{ flex: 1 }}>
        <T variant="title">{houseAuthor(comment.author, houses)}</T>
        <T>{comment.text}</T>
        <T variant="small" tint={color.subtle}>{relativeTime(comment.at)}</T>
      </View>
    </View>)}
  </View>;
}

export function Discussion({ onAdd, collection, houses, comments = [], allow = true }: {
  houses: Property[]; onAdd: (text: string) => void; collection: 'meetings' | 'posts'; comments?: Comment[]; allow?: boolean;
}) {
  const [text, setText] = useState('');
  function publish() {
    if (!text.trim()) return;
    onAdd(text.trim());
    setText('');
  }
  return <Section title={collection === 'meetings' ? 'Preguntas sobre la junta' : 'Comentarios'}>
    <Card style={{ padding: 16, gap: 14 }}>
      <Timeline houses={houses} comments={comments} empty="Todavía no hay comentarios." />
      {allow && <>
        <Field label={collection === 'meetings' ? 'Escribe tu pregunta' : 'Escribe un comentario'} value={text} onChangeText={setText} multiline maxLength={1000} />
        <Button label="Enviar" icon="send" disabled={!text.trim()} onPress={publish} style={{ alignSelf: 'flex-start' }} />
      </>}
    </Card>
  </Section>;
}
