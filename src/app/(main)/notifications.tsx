import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ErrorText, Field, Select, Sheet } from '@/components/forms';
import { go } from '@/components/navigation';
import { Page, PageTitle } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Button, Card, Empty, Row, T } from '@/components/ui';
import { visibleNotices } from '@/data/access';
import { menu } from '@/data/catalog';
import type { Notice } from '@/data/model';
import { activateNotifications, scheduleNotice } from '@/data/notifications';
import { prependNotice, useDemo } from '@/data/store';
import { dateTime, id, now } from '@/data/time';

function PrivateNoticeForm({ property, close }: { property?: string; close: () => void }) {
  const { role, change, scope, properties } = useDemo();
  const [propertyId, setPropertyId] = useState(properties.some(item => item.id === property) ? property! : properties[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  function send() {
    if (role !== 'admin') return;
    if (!propertyId || !title.trim() || !text.trim()) { setError('Indica la vivienda, el asunto y el mensaje.'); return; }
    change(data => prependNotice(data, {
      id: id(), scope, title: title.trim(), text: text.trim(), at: now(), feature: 'notifications', propertyId, readBy: ['admin'],
    }), 'Notificación privada enviada');
    close();
  }
  return <Sheet title="Notificar a una vivienda" close={close}>
    <Select label="Vivienda destinataria" value={propertyId} onChange={setPropertyId} options={properties.map(item => ({ value: item.id, label: item.label }))} />
    <Field label="Asunto" value={title} onChangeText={setTitle} maxLength={120} />
    <Field label="Mensaje" value={text} onChangeText={setText} multiline maxLength={1600} />
    <ErrorText message={error} />
    <Button icon="send" label="Enviar notificación" onPress={send} />
  </Sheet>;
}

export default function InboxPage() {
  const { target } = useLocalSearchParams<{ target?: string }>();
  return <InboxContent key={target} target={target} />;
}

function InboxContent({ target }: { target?: string }) {
  const { data, scope, role, properties, change, toast } = useDemo();
  const [compose, setCompose] = useState(role === 'admin' && properties.some(item => item.id === target));
  const [selected, setSelected] = useState<string>();
  const notices = visibleNotices(data, role, scope).sort((a, b) => b.at.localeCompare(a.at));
  const current = notices.find(item => item.id === selected);
  const unread = notices.filter(item => !item.readBy.includes(role));
  function markRead(items: Notice[]) {
    const ids = new Set(items.map(item => item.id));
    if (!ids.size) return;
    change(state => ({
      ...state, notices: state.notices.map(item => ids.has(item.id) && !item.readBy.includes(role) ? { ...item, readBy: [...item.readBy, role] } : item),
    }));
  }
  async function test() {
    try {
      if (!(await activateNotifications())) { toast('Permite las notificaciones de Patio en este dispositivo.'); return; }
      const sent = await scheduleNotice('Patio', 'Las notificaciones de la demo están activas.');
      toast(sent ? 'Notificación local enviada' : 'No se pudo enviar la prueba.');
    } catch { toast('No se pudo activar la notificación de prueba.'); }
  }
  return <Page>
    <PageTitle feature='notifications' action={role === 'admin' && properties.length > 0 &&
      <Button label="Notificar a una vivienda" icon="send" onPress={() => setCompose(true)} />} />
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
      {unread.length > 0 && <Button label="Marcar todas como leídas" icon="check" variant="outline" onPress={() => markRead(unread)} />}
      <Button label="Probar notificación móvil" icon="bell" variant="outline" onPress={() => void test()} />
    </View>
    {notices.length ? <Card>
      {notices.map(item => <Row key={item.id} icon={item.propertyId ? 'lock' : menu[item.feature].icon} title={item.title}
        detail={`${dateTime(item.at)}${item.propertyId ? ` · ${properties.find(property => property.id === item.propertyId)?.label ?? 'Mensaje privado'}` : ''}`}
        end={!item.readBy.includes(role) ? <Badge>Nueva</Badge> : undefined}
        onPress={() => { markRead([item]); setSelected(item.id); }} />)}
    </Card> : <Empty title="Sin notificaciones en esta comunidad" icon="bell" />}
    {current && <Sheet title={current.title} close={() => setSelected(undefined)}>
      <T variant="small" tint={color.muted}>{dateTime(current.at)}{current.propertyId ? ' · Notificación privada' : ''}</T>
      <T>{current.text}</T>
      {current.feature !== 'notifications' && <Button label={`Abrir ${menu[current.feature].title.toLowerCase()}`} icon="arrow-up-right"
        onPress={() => { setSelected(undefined); go(current.feature, current.targetId); }} />}
    </Sheet>}
    {compose && <PrivateNoticeForm property={target} close={() => setCompose(false)} />}
  </Page>;
}
