import { useState } from 'react';
import { View } from 'react-native';
import { Field } from '@/components/forms';
import { go } from '@/components/navigation';
import { Page, PageTitle } from '@/components/page';
import { color } from '@/components/theme';
import { Avatar, Button, Card, IconTile, T } from '@/components/ui';
import { isGlobal } from '@/data/access';
import { answerQuestion } from '@/data/assistant';
import { useDemo } from '@/data/store';
import { id } from '@/data/time';

type Exchange = { id: string; question: string; response: ReturnType<typeof answerQuestion> };

export default function AssistantPage() {
  const { data, scope, role, user, community } = useDemo();
  const [query, setQuery] = useState('');
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const suggestions = isGlobal(scope)
    ? ['¿Qué avisos urgentes hay?', '¿Cómo reservo la pista de pádel?', '¿Cuál es el saldo de la comunidad?']
    : ['¿Cuándo es la próxima junta?', '¿Qué encuestas están abiertas?', '¿Cómo están mis recibos?'];
  function ask(value: string) {
    const question = value.trim();
    if (!question) return;
    setExchanges(current => [...current, { id: id(), question, response: answerQuestion(question, data, scope, role) }]);
    setQuery('');
  }
  return <Page>
    <PageTitle feature='assistant' detail={`Consultas sobre ${community.name}`} />
    <Card style={{ padding: 16, gap: 12, backgroundColor: '#EFF4E9' }}>
      <IconTile icon="zap" />
      <T variant="section">¿Qué quieres consultar?</T>
      <T tint={color.muted}>Asistente de demostración con respuestas basadas en los datos locales de la comunidad.</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
        {suggestions.map(value => <Button key={value} label={value} variant="outline" onPress={() => ask(value)} />)}
      </View>
    </Card>
    {exchanges.map(exchange => <View key={exchange.id} style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 8 }}>
        <T style={{ flexShrink: 1 }}>{exchange.question}</T><Avatar label={user.initials} size={29} />
      </View>
      <Card style={{ padding: 13, gap: 8 }}>
        <T variant="title" tint={color.green}>Patio</T><T>{exchange.response.text}</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {exchange.response.links.map((link, index) => <Button key={`${link.title}-${index}`} label={link.title} icon="arrow-up-right" variant="outline"
            onPress={() => go(link.feature, link.id)} />)}
        </View>
      </Card>
    </View>)}
    <Card style={{ padding: 13, gap: 8 }}>
      <Field label="Tu consulta" placeholder="Escribe una pregunta" value={query} onChangeText={setQuery} maxLength={350}
        onSubmitEditing={() => ask(query)} returnKeyType="send" />
      <Button label="Preguntar" icon="send" disabled={!query.trim()} onPress={() => ask(query)} style={{ alignSelf: 'flex-end' }} />
    </Card>
  </Page>;
}
