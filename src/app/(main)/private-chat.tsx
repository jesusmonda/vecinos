import { Redirect, useLocalSearchParams } from 'expo-router';
import { visibleThreads } from '@/data/access';
import { useDemo } from '@/data/demo-context';

export default function PrivateChatPageScreen() {
  const { data, properties, role, scope } = useDemo();
  const { target } = useLocalSearchParams<{ target?: string }>();
  const threads = visibleThreads(data, role, scope, true);
  const thread = threads.find(item => item.id === target)
    ?? (role === 'owner' ? threads.find(item => item.propertyId === properties[0]?.id) : undefined);

  if (thread) return <Redirect href={{ pathname: '/chat-conversation', params: { target: thread.id } }} />;
  if (role === 'owner' && properties[0]) {
    return <Redirect href={{ pathname: '/chat-conversation', params: { propertyId: properties[0].id } }} />;
  }
  return <Redirect href="/chats" />;
}
