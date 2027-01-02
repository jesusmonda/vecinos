import { Stack, useLocalSearchParams } from 'expo-router';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { Conversation, ConversationHeader } from '@/components/conversation';
import { color } from '@/components/theme';
import { Empty } from '@/components/ui';
import { communityThread, residenceName, unitLabel, visibleThreads } from '@/data/access';
import { useScreenState } from '@/data/use-screen-state';

export default function ConversationPageScreen() {
  const { change, community, data, properties, role, scope, user } = useScreenState();
  const { target, propertyId } = useLocalSearchParams<{ target?: string; propertyId?: string }>();
  const group = communityThread(data, scope);
  const housing = visibleThreads(data, role, scope, true);
  const existing = group && group.id === target ? group
    : housing.find(item => item.id === target)
      ?? (propertyId ? housing.find(item => item.propertyId === propertyId) : undefined);
  const draftProperty = properties.find(item => item.id === propertyId);
  const draft = !existing && draftProperty ? {
    id: `housing-${scope}-${draftProperty.id}`, scope, title: 'Administración',
    propertyId: draftProperty.id, icon: 'briefcase', messages: [],
  } : undefined;
  const thread = existing ?? draft;
  const isGroup = !!thread && thread.id === group?.id;
  const property = properties.find(item => item.id === thread?.propertyId);
  const title = isGroup ? residenceName(data, scope) : thread?.propertyId
    ? role === 'admin' ? unitLabel(property?.label ?? 'Conversación') : 'Administración'
    : thread?.title ?? 'Conversación';
  return <>
    <Stack.Screen options={{
      title,
      headerTitleAlign: 'left',
      headerTitle: () => <ConversationHeader title={title} subtitle={isGroup ? 'Grupo de la comunidad' : community.name}
        icon={isGroup ? 'users' : thread?.propertyId ? 'home' : undefined} />,
    }} />
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: color.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {thread ? <Conversation houses={data.properties} change={change} role={role} scope={scope} user={user} key={thread.id} thread={thread} expanded draft={!!draft} /> : <View style={{ padding: 16 }}><Empty title="Conversación no disponible" /></View>}
    </KeyboardAvoidingView>
  </>;
}
