import { router, useLocalSearchParams } from 'expo-router';
import { Conversation } from '@/components/conversation';
import { go } from '@/components/navigation';
import { Page, PageTitle } from '@/components/page';
import { Button, Card, Row } from '@/components/ui';
import { visibleThreads } from '@/data/access';
import { useDemo } from '@/data/store';

export default function ChatsPage() {
  const { target } = useLocalSearchParams<{ target?: string }>();
  const { data, role, scope } = useDemo();
  const threads = visibleThreads(data, role, scope, false);
  const thread = threads.find(item => item.id === target);

  return <Page key={thread?.id}>
    {thread ? <>
      <Button label="Chat vecinal" icon="arrow-left" variant="outline"
        onPress={() => router.setParams({ target: '' })} style={{ alignSelf: 'flex-start' }} />
      <PageTitle title={thread.title} detail="Conversación de la comunidad" />
      <Conversation key={thread.id} thread={thread} />
    </> : <>
      <PageTitle feature="chats" action={<Button label="Hablar con administración" variant="outline" icon="lock" onPress={() => go('private-chat')} />} />
      <Card>
        {threads.map(item => <Row key={item.id} icon={item.icon} title={item.title}
          detail={item.messages.at(-1)?.text.slice(0, 100) ?? 'Todavía no hay mensajes'} onPress={() => go('chats', item.id)} />)}
      </Card>
    </>}
  </Page>;
}
