import { router, useLocalSearchParams } from 'expo-router';
import { Conversation } from '@/components/conversation';
import { go } from '@/components/navigation';
import { Page, PageTitle } from '@/components/page';
import { Button, Card, Empty, Row } from '@/components/ui';
import { visibleThreads } from '@/data/access';
import { useDemo } from '@/data/store';
import { id } from '@/data/time';

export default function PrivateChatPage() {
  const { target } = useLocalSearchParams<{ target?: string }>();
  const { data, role, scope, properties, change } = useDemo();
  const threads = visibleThreads(data, role, scope, true);
  const thread = threads.find(item => item.id === target);
  const property = properties.find(item => item.id === thread?.propertyId);

  function openConversation(propertyId: string) {
    const existing = threads.find(item => item.propertyId === propertyId);
    if (existing) { go('private-chat', existing.id); return; }
    const created = { id: id(), scope, title: 'Administración', propertyId, icon: 'lock', messages: [] };
    change(data => ({ ...data, threads: [...data.threads, created] }));
    go('private-chat', created.id);
  }

  return <Page key={thread?.id}>
    {thread && property ? <>
      <Button label="Conversaciones privadas" icon="arrow-left" variant="outline"
        onPress={() => router.setParams({ target: '' })} style={{ alignSelf: 'flex-start' }} />
      <PageTitle title={role === 'admin' ? property.label : thread.title} detail={`Conversación privada · ${property.label}`} />
      <Conversation key={thread.id} thread={thread} />
    </> : <>
      <PageTitle feature='private-chat' action={<Button label="Chat vecinal" variant="outline" icon="users" onPress={() => go('chats')} />} />
      {properties.length ? <Card>
        {properties.map(item => {
          const last = threads.find(thread => thread.propertyId === item.id)?.messages.at(-1);
          const detail = last ? `${last.sender} · ${last.text.slice(0, 100)}`
            : role === 'admin' ? item.owner : 'Iniciar conversación con administración';
          return <Row key={item.id} icon="lock" title={item.label} detail={detail} onPress={() => openConversation(item.id)} />;
        })}
      </Card> : <Empty title="Sin viviendas vinculadas" icon="home" />}
    </>}
  </Page>;
}
