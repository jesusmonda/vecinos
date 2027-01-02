import { useState } from 'react';
import { View } from 'react-native';
import { ErrorText, Field, Select, Sheet } from '@/components/forms';
import { Page } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Button, Card, Empty, Row, Section, T } from '@/components/ui';
import { normalizeEmail, ownerEmail, users } from '@/data/access';
import type { Property, Tenant } from '@/data/model';
import { tenantStatuses } from '@/data/labels';
import { useScreenState, type ScreenState } from '@/data/use-screen-state';
import { useCreateSheet } from '@/data/use-create-sheet';
import { id } from '@/data/time';

const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function PropertyForm({ property, close, change, role, scope }: { property?: Property; close: () => void; } & Pick<ScreenState, 'change' | 'role' | 'scope'>) {
  const [label, setLabel] = useState(property?.label ?? '');
  const [email, setEmail] = useState(property?.email ?? '');
  const [error, setError] = useState('');
  function save() {
    if (role !== 'admin') return;
    if (!label.trim() || !emailPattern.test(email.trim())) {
      setError('Introduce la vivienda y un correo válido.');
      return;
    }
    const clean = normalizeEmail(email);
    const record = { id: property?.id ?? id(), label: label.trim(), owner: clean === ownerEmail ? users.owner.name : property && normalizeEmail(property.email) === clean ? property.owner : label.trim(), email: clean, scope };
    const success = change(data => {
      if (data.properties.some(item => item.id !== record.id && (item.scope ?? 'block') === scope && item.label.toLowerCase() === record.label.toLowerCase())) return 'Ya existe una vivienda con ese nombre.';
      return { ...data, properties: property ? data.properties.map(item => item.id === property.id ? record : item) : [...data.properties, record] };
    }, property ? 'Vivienda actualizada' : 'Vivienda incorporada');
    if (success) close();
  }
  return <Sheet title={property ? 'Editar vivienda' : 'Incorporar vivienda'} close={close}>
    <Field label="Vivienda" placeholder="Ej. Bloque A · 2.º B" value={label} onChangeText={setLabel} maxLength={70} />
    <Field label="Correo del propietario" placeholder="correo@ejemplo.com" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
    <T variant="small" tint={color.muted}>El correo vincula la vivienda al perfil del propietario.</T>
    <ErrorText message={error} />
    <Button label="Guardar vivienda" icon="check" onPress={save} />
  </Sheet>;
}

function TenantForm({ close, change, properties, role }: { close: () => void; } & Pick<ScreenState, 'change' | 'properties' | 'role'>) {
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

export default function HousingPageScreen() {
  const { change, data, properties, role, scope } = useScreenState();
  const [editing, setEditing] = useState<Property | 'new'>();
  const [inviting, setInviting] = useState(false);
  const { creating, closeCreate } = useCreateSheet();
  const [removing, setRemoving] = useState<Tenant>();
  const tenants = data.tenants.filter(tenant => properties.some(property => property.id === tenant.propertyId));
  return <Page>
    <Section title={role === 'admin' ? 'Padrón de viviendas' : 'Mis viviendas'}>
      {properties.length ? <Card>{properties.map(property => (
        <Row key={property.id} icon="home" title={property.label}
          end={role === 'admin' ? <View style={{ alignItems: 'flex-end' }}>
            <Button label="Editar" variant="plain" icon="edit-2" onPress={() => setEditing(property)} />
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
    {(editing || (creating && role === 'admin')) && <PropertyForm change={change} role={role} scope={scope} property={editing === 'new' ? undefined : editing}
      close={() => { setEditing(undefined); if (creating) closeCreate(); }} />}
    {(inviting || (creating && role === 'owner')) && <TenantForm change={change} properties={properties} role={role} close={() => { setInviting(false); if (creating) closeCreate(); }} />}
    {removing && <Sheet title="Retirar inquilino" close={() => setRemoving(undefined)}>
      <T>¿Quieres retirar el acceso del inquilino a esta vivienda?</T>
      <Button label="Retirar acceso" variant="danger" onPress={() => {
        change(current => ({ ...current, tenants: current.tenants.filter(item => item.id !== removing.id) }), 'Inquilino retirado');
        setRemoving(undefined);
      }} />
    </Sheet>}
  </Page>;
}
