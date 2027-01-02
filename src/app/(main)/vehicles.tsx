import { useState } from 'react';
import { View } from 'react-native';
import { ErrorText, Field, Select, Sheet } from '@/components/forms';
import { Page } from '@/components/page';
import { color } from '@/components/theme';
import { Button, Card, Empty, Row, Section, T } from '@/components/ui';
import { visibleProperties } from '@/data/access';
import type { Vehicle } from '@/data/model';
import { useScreenState, type ScreenState } from '@/data/use-screen-state';
import { useCreateSheet } from '@/data/use-create-sheet';
import { id } from '@/data/time';

function normalizePlate(plate: string) {
  return plate.normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function VehicleForm({ existing, close, change, properties }: { existing?: Vehicle; close: () => void; } & Pick<ScreenState, 'change' | 'properties'>) {
  const [plate, setPlate] = useState(existing?.plate ?? '');
  const [spot, setSpot] = useState(existing?.spot ?? '');
  const [propertyId, setPropertyId] = useState(existing?.propertyId ?? properties[0]?.id ?? '');
  const [error, setError] = useState('');
  function save() {
    const cleaned = normalizePlate(plate);
    if (cleaned.length < 5 || cleaned.length > 10 || !/[0-9]/.test(cleaned) || !/[A-Z]/.test(cleaned) || !spot.trim() || !propertyId) {
      setError('Introduce una matrícula válida, la plaza y la vivienda.');
      return;
    }
    const display = /^\d{4}[A-Z]{3}$/.test(cleaned) ? `${cleaned.slice(0, 4)} ${cleaned.slice(4)}` : cleaned;
    if (change(data => {
      if (data.vehicles.some(vehicle => vehicle.id !== existing?.id && normalizePlate(vehicle.plate) === cleaned)) return 'La matrícula ya está registrada.';
      const vehicle = { id: existing?.id ?? id(), plate: display, spot: spot.trim(), propertyId };
      return { ...data, vehicles: existing ? data.vehicles.map(item => item.id === existing.id ? vehicle : item) : [...data.vehicles, vehicle] };
    }, 'Vehículo guardado')) close();
  }
  return <Sheet title={existing ? 'Editar vehículo' : 'Registrar vehículo'} close={close}>
    <Select label="Vivienda" options={properties.map(property => ({ value: property.id, label: property.label }))} value={propertyId} onChange={setPropertyId} />
    <Field label="Matrícula" autoCapitalize="characters" placeholder="4728 LTM" value={plate} onChangeText={setPlate} maxLength={14} />
    <Field label="Plaza de garaje" placeholder="A-024" value={spot} onChangeText={setSpot} maxLength={30} />
    <ErrorText message={error} />
    <Button label="Guardar vehículo" icon="check" onPress={save} />
    {existing && <Button label="Retirar vehículo" variant="danger" icon="trash-2" onPress={() => {
      change(data => ({ ...data, vehicles: data.vehicles.filter(item => item.id !== existing.id) }), 'Vehículo retirado');
      close();
    }} />}
  </Sheet>;
}

export default function VehiclesPageScreen() {
  const { change, data, properties, role, scope } = useScreenState();
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState('');
  const [editing, setEditing] = useState<Vehicle | 'new'>();
  const { creating, closeCreate } = useCreateSheet();
  const communityProperties = visibleProperties(data, 'admin', scope);
  const visible = data.vehicles.filter(item => communityProperties.some(property => property.id === item.propertyId));
  const myVehicles = visible.filter(vehicle => properties.some(property => property.id === vehicle.propertyId));
  const match = visible.find(item => normalizePlate(item.plate) === searched);
  return <Page>
    <Card style={{ padding: 15, gap: 11 }}>
      <Field label="Matrícula completa" placeholder="Ej. 1834 MBD" value={query} onChangeText={value => { setQuery(value); setSearched(''); }}
        autoCapitalize="characters" onSubmitEditing={() => setSearched(normalizePlate(query))} />
      <Button label="Buscar matrícula" icon="search" disabled={normalizePlate(query).length < 5} onPress={() => setSearched(normalizePlate(query))} style={{ alignSelf: 'flex-start' }} />
    </Card>
    {!!searched && (match ? <Card>
      <Row icon="truck" title={match.plate} detail={`Plaza ${match.spot} · ${data.properties.find(property => property.id === match.propertyId)?.label ?? ''}`} />
      <View style={{ paddingHorizontal: 15, paddingBottom: 13 }}><T variant="small" tint={color.muted}>Si el vehículo ocupa tu plaza, puedes contactar con administración desde el chat privado.</T></View>
    </Card> : <Empty title="Matrícula sin registrar" detail="Comprueba los caracteres y vuelve a buscar." />)}
    <Section title={role === 'admin' ? 'Vehículos registrados' : 'Mis vehículos'}>
      {myVehicles.length ? <Card>{myVehicles.map(vehicle => <Row key={vehicle.id} icon="truck" title={vehicle.plate} detail={`Plaza ${vehicle.spot}`} onPress={() => setEditing(vehicle)} />)}</Card>
        : <Empty title="Sin vehículos registrados" icon="truck" />}
    </Section>
    {(editing || (creating && properties.length > 0)) && <VehicleForm change={change} properties={properties} existing={editing === 'new' ? undefined : editing}
      close={() => { setEditing(undefined); if (creating) closeCreate(); }} />}
  </Page>;
}
