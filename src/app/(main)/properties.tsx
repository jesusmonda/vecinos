import { useState } from 'react';
import { View } from 'react-native';
import { ErrorText, Field, Select, Sheet } from '@/components/forms';
import { go } from '@/components/navigation';
import { Page, PageTitle } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Button, Card, Empty, Row, Section, T } from '@/components/ui';
import { normalizeEmail, ownerEmail } from '@/data/access';
import type { Property, Tenant } from '@/data/model';
import { tenantStatuses } from '@/data/labels';
import { useDemo } from '@/data/store';
import { id } from '@/data/time';

const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function PropertyForm({ property, close }: { property?: Property; close: () => void }) {
  const { role, scope, change } = useDemo();
  const [label, setLabel] = useState(property?.label ?? '');
  const [owner, setOwner] = useState(property?.owner ?? '');
  const [email, setEmail] = useState(property?.email ?? '');
  const [error, setError] = useState('');
  function save() {
    if (role !== 'admin') return;
    if (!label.trim() || !owner.trim() || !emailPattern.test(email.trim())) {
      setError('Introduce la vivienda, el nombre del titular y un correo válido.');
      return;
    }
    const clean = normalizeEmail(email);
    const record = { id: property?.id ?? id(), label: label.trim(), owner: clean === ownerEmail ? 'Lucía Martín' : owner.trim(), email: clean, scope };
    const success = change(data => {
      if (data.properties.some(item => item.id !== record.id && (item.scope ?? 'block') === scope && item.label.toLowerCase() === record.label.toLowerCase())) return 'Ya existe una vivienda con ese nombre.';
      return { ...data, properties: property ? data.properties.map(item => item.id === property.id ? record : item) : [...data.properties, record] };
    }, property ? 'Vivienda actualizada' : 'Vivienda incorporada');
    if (success) close();
  }
  return <Sheet title={property ? 'Editar vivienda' : 'Incorporar vivienda'} close={close}>
    <Field label="Vivienda" placeholder="Ej. Bloque A · 2.º B" value={label} onChangeText={setLabel} maxLength={70} />
    <Field label="Nombre del propietario" value={owner} onChangeText={setOwner} maxLength={80} />
    <Field label="Correo del propietario" placeholder={ownerEmail} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
    <T variant="small" tint={color.muted}>Usa {ownerEmail} para vincular la vivienda a Lucía en la demo. Un titular puede tener varias viviendas.</T>
    <ErrorText message={error} />
    <Button label="Guardar vivienda" icon="check" onPress={save} />
  </Sheet>;
}

function TenantForm({ close }: { close: () => void }) {
  const { properties, change, role } = useDemo();
  const [propertyId, setPropertyId] = useState(properties[0]?.id ?? '');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  function invite() {
    if (role !== 'owner') return;
    if (!propertyId || !name.trim() || !emailPattern.test(email.trim())) {
      setError('Selecciona una vivienda y completa los datos del inquilino.');
      return;
    }
    const clean = normalizeEmail(email);
    const success = change(data => {
      if (data.tenants.some(item => item.propertyId === propertyId && item.email === clean)) return 'Ya existe una invitación para este inquilino.';
      const tenant: Tenant = { id: id(), propertyId, name: name.trim(), email: clean, state: 'invited' };
      return { ...data, tenants: [...data.tenants, tenant] };
    }, 'Invitación de demo registrada');
    if (success) close();
  }
  return <Sheet title="Invitar inquilino" close={close}>
    <Select label="Vivienda" options={properties.map(item => ({ value: item.id, label: item.label }))} value={propertyId} onChange={setPropertyId} />
    <Field label="Nombre del inquilino" value={name} onChangeText={setName} maxLength={80} />
    <Field label="Correo del inquilino" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
    <T variant="small" tint={color.muted}>La invitación queda registrada en esta demo local.</T>
    <ErrorText message={error} />
    <Button label="Registrar invitación" icon="send" onPress={invite} />
  </Sheet>;
}

export default function HousingPage() {
  const { role, properties, data, change } = useDemo();
  const [editing, setEditing] = useState<Property | 'new'>();
  const [inviting, setInviting] = useState(false);
  const [removing, setRemoving] = useState<Tenant>();
  const tenants = data.tenants.filter(tenant => properties.some(property => property.id === tenant.propertyId));
  return <Page>
    <PageTitle feature='properties' action={role === 'admin'
      ? <Button label="Incorporar vivienda" icon="plus" onPress={() => setEditing('new')} />
      : properties.length > 0 && <Button label="Invitar inquilino" icon="user-plus" onPress={() => setInviting(true)} />} />
    <Section title={role === 'admin' ? 'Padrón de viviendas' : 'Mis viviendas'}>
      {properties.length ? <Card>{properties.map(property => (
        <Row key={property.id} icon="home" title={property.label} detail={role === 'admin' ? `${property.owner} · ${property.email}` : property.owner}
          end={role === 'admin' ? <View style={{ alignItems: 'flex-end' }}>
            <Button label="Editar" variant="plain" icon="edit-2" onPress={() => setEditing(property)} />
            <Button label="Notificar" variant="plain" icon="bell" onPress={() => go('notifications', property.id)} />
          </View> : undefined} />
      ))}</Card> : <Empty icon="home" title="Todavía no hay viviendas" />}
    </Section>
    <Section title="Inquilinos">
      {tenants.length ? <Card>{tenants.map(tenant => (
        <Row key={tenant.id} icon="user" tone="blue" title={tenant.name} detail={`${properties.find(item => item.id === tenant.propertyId)?.label ?? ''} · ${tenant.email}`}
          end={<View style={{ alignItems: 'flex-end' }}><Badge tone={tenant.state === 'active' ? 'green' : 'amber'}>{tenantStatuses[tenant.state]}</Badge>
            {role === 'owner' && <Button label="Retirar" variant="danger" onPress={() => setRemoving(tenant)} />}</View>} />
      ))}</Card> : <Empty icon="users" title="Todavía no hay inquilinos" />}
    </Section>
    {editing && <PropertyForm property={editing === 'new' ? undefined : editing} close={() => setEditing(undefined)} />}
    {inviting && <TenantForm close={() => setInviting(false)} />}
    {removing && <Sheet title="Retirar inquilino" close={() => setRemoving(undefined)}>
      <T>¿Quieres retirar el acceso de {removing.name} a esta vivienda?</T>
      <Button label="Retirar acceso" variant="danger" onPress={() => {
        change(current => ({ ...current, tenants: current.tenants.filter(item => item.id !== removing.id) }), 'Inquilino retirado');
        setRemoving(undefined);
      }} />
    </Sheet>}
  </Page>;
}
