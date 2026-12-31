import { useState } from 'react';
import { ErrorText, Field, Sheet } from '@/components/forms';
import { go } from '@/components/navigation';
import { Page, PageTitle } from '@/components/page';
import { color } from '@/components/theme';
import { Button, Card, Empty, Row, Section, T } from '@/components/ui';
import type { Contact } from '@/data/model';
import { inScope } from '@/data/access';
import { useDemo } from '@/data/store';
import { id } from '@/data/time';

function ContactForm({ close }: { close: () => void }) {
  const { scope, change, role } = useDemo();
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  function save() {
    if (role !== 'admin') return;
    if (!name.trim() || !position.trim() || phone.replace(/\D/g, '').length < 7) {
      setError('Introduce nombre, función y un teléfono válido.');
      return;
    }
    const contact: Contact = { id: id(), scope, name: name.trim(), role: position.trim(), phone: phone.trim(), icon: 'phone' };
    if (change(data => ({ ...data, contacts: [...data.contacts, contact] }), 'Contacto guardado')) close();
  }
  return <Sheet title="Añadir contacto útil" close={close}>
    <Field label="Nombre" value={name} onChangeText={setName} maxLength={70} />
    <Field label="Función o servicio" value={position} onChangeText={setPosition} maxLength={70} />
    <Field label="Teléfono" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
    <ErrorText message={error} />
    <Button label="Guardar contacto" onPress={save} icon="check" />
  </Sheet>;
}

export default function ContactsPage() {
  const { data, role, scope, community } = useDemo();
  const [creating, setCreating] = useState(false);
  const contacts = inScope(data.contacts, scope);
  return <Page>
    <PageTitle feature='contacts' action={role === 'admin' && <Button label="Añadir contacto" onPress={() => setCreating(true)} icon="plus" />} />
    <Card style={{ padding: 16, alignItems: 'flex-start', gap: 6 }}>
      <T variant="section">{community.name}</T>
      <T tint={color.muted}>{community.address}</T>
      <Button label="Abrir chat con administración" variant="outline" icon="message-circle" onPress={() => go('private-chat')} />
    </Card>
    <Section title="Directorio de la comunidad">
      {contacts.length ? <Card>{contacts.map(item => <Row key={item.id} icon={item.icon} title={item.name} detail={item.role}
        end={<T variant="small" tint={color.green} selectable>{item.phone}</T>} />)}</Card> : <Empty icon="phone" title="Todavía no hay contactos" />}
    </Section>
    {creating && <ContactForm close={() => setCreating(false)} />}
  </Page>;
}
