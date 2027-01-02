import { useState } from 'react';
import { View } from 'react-native';
import { ErrorText, Field, Sheet } from '@/components/forms';
import { Page } from '@/components/page';
import { color } from '@/components/theme';
import { Button, Card, Empty, Row, T } from '@/components/ui';
import type { Contact } from '@/data/model';
import { houseAuthor, inScope } from '@/data/access';
import { useScreenState, type ScreenState } from '@/data/use-screen-state';
import { useCreateSheet } from '@/data/use-create-sheet';
import { id } from '@/data/time';

function ContactForm({ close, change, role, scope }: { close: () => void; } & Pick<ScreenState, 'change' | 'role' | 'scope'>) {
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [phones, setPhones] = useState(['']);
  const [error, setError] = useState('');
  function save() {
    if (role !== 'admin') return;
    const numbers = phones.map(phone => phone.trim());
    if (!name.trim() || !position.trim() || numbers.some(phone => phone.replace(/\D/g, '').length < 7)) {
      setError('Introduce nombre, función y un teléfono válido.');
      return;
    }
    if (new Set(numbers.map(phone => phone.replace(/\D/g, ''))).size !== numbers.length) {
      setError('No repitas el mismo teléfono.');
      return;
    }
    const contact: Contact = { id: id(), scope, name: name.trim(), role: position.trim(), phones: numbers, icon: 'phone' };
    if (change(data => ({ ...data, contacts: [...data.contacts, contact] }), 'Contacto guardado')) close();
  }
  return <Sheet title="Añadir contacto útil" close={close}>
    <Field label="Nombre" value={name} onChangeText={setName} maxLength={70} />
    <Field label="Función o servicio" value={position} onChangeText={setPosition} maxLength={70} />
    {phones.map((phone, index) => <View key={index} style={{ gap: 5 }}>
      <Field label={phones.length === 1 ? 'Teléfono' : `Teléfono ${index + 1}`} value={phone}
        onChangeText={value => setPhones(current => current.map((item, i) => i === index ? value : item))} keyboardType="phone-pad" />
      {phones.length > 1 && <Button label="Eliminar teléfono" icon="x" variant="plain"
        onPress={() => setPhones(current => current.filter((_, i) => i !== index))} />}
    </View>)}
    <Button label="Añadir teléfono" icon="plus" variant="outline" onPress={() => setPhones(current => [...current, ''])} />
    <ErrorText message={error} />
    <Button label="Guardar contacto" onPress={save} icon="check" />
  </Sheet>;
}

export default function ContactsPageScreen() {
  const { change, data, role, scope } = useScreenState();
  const { creating, closeCreate } = useCreateSheet();
  const contacts = inScope(data.contacts, scope);
  return <Page>
      {contacts.length ? <Card>{contacts.map(item => <Row key={item.id} icon={item.icon} title={houseAuthor(item.name, data.properties)} detail={item.role}
        end={<View style={{ alignItems: 'flex-end', gap: 3 }}>
          {item.phones.map(phone => <T key={phone} variant="small" tint={color.green} selectable>{phone}</T>)}
        </View>} />)}</Card> : <Empty icon="phone" title="Todavía no hay contactos" />}
    {creating && role === 'admin' && <ContactForm change={change} role={role} scope={scope} close={closeCreate} />}
  </Page>;
}
