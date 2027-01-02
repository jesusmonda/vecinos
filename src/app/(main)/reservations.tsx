import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { DateField } from '@/components/date-field';
import { Select, Sheet } from '@/components/forms';
import { Page } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Button, Card, Empty, IconTile, Row, Section, T } from '@/components/ui';
import { inScope, visibleProperties } from '@/data/access';
import { openingHours, spaces } from '@/data/catalog';
import type { Space, Reservation } from '@/data/model';
import { useScreenState, type ScreenState } from '@/data/use-screen-state';
import { atDay, dayKey, formatDate, id } from '@/data/time';

function slotTime(date: string, time: string) {
  return atDay(date, time).getTime();
}

function Book({ space, close, change, data, properties, role, scope }: { space: Space; close: () => void; } & Pick<ScreenState, 'change' | 'data' | 'properties' | 'role' | 'scope'>) {
  const [day, setDay] = useState(dayKey());
  const [time, setTime] = useState('');
  const [propertyId, setPropertyId] = useState(properties[0]?.id ?? '');
  const taken = (reservations: Reservation[], hour: string) => reservations.some(item =>
    item.scope === scope && item.spaceId === space.id && item.date === day && item.time === hour
  );
  const hours = openingHours.filter(hour => slotTime(day, hour) > Date.now() && !taken(data.reservations, hour));
  function book() {
    if (!hours.includes(time) || !propertyId) return;
    if (change(current => {
      if (!visibleProperties(current, role, scope).some(property => property.id === propertyId)) return 'Vivienda no disponible.';
      if (slotTime(day, time) <= Date.now() || taken(current.reservations, time)) return 'Este turno ya no está disponible.';
      return { ...current, reservations: [...current.reservations, { id: id(), scope, spaceId: space.id, date: day, time, propertyId }] };
    }, 'Reserva confirmada')) close();
  }
  return <Sheet title={space.name} close={close}>
    <DateField label="Día de la reserva" value={day} onChange={value => { setDay(value); setTime(''); }} />
    <Select label="Vivienda" value={propertyId} onChange={setPropertyId} options={properties.map(property => ({ value: property.id, label: property.label }))} />
    {hours.length ? <Select label="Horas disponibles" value={time} onChange={setTime} options={hours.map(hour => ({ value: hour, label: hour }))} />
      : <T tint={color.muted}>No quedan turnos disponibles para este día.</T>}
    <Button label="Confirmar reserva" icon="check" onPress={book} disabled={!hours.includes(time) || !propertyId} />
  </Sheet>;
}

export default function ReservationsPageScreen() {
  const { change, data, properties, role, scope } = useScreenState();
  const { target } = useLocalSearchParams<{ target?: string }>();
  const [space, setSpace] = useState<Space>();
  const [cancel, setCancel] = useState<Reservation>();
  const reservations = inScope(data.reservations, scope)
    .filter(item => properties.some(property => property.id === item.propertyId))
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const upcoming = reservations.filter(item => slotTime(item.date, item.time) > Date.now());
  const earlier = reservations.filter(item => slotTime(item.date, item.time) <= Date.now());

  function row(item: Reservation, active: boolean) {
    const facility = spaces.find(value => value.id === item.spaceId);
    return <Row key={item.id} icon={facility?.icon ?? 'clock'} tone={item.id === target ? 'green' : 'purple'}
      title={facility?.name ?? 'Reserva'} detail={`${formatDate(item.date)} · ${item.time} · ${properties.find(property => property.id === item.propertyId)?.label ?? ''}`}
      end={active ? <Button label="Cancelar" variant="plain" onPress={() => setCancel(item)} /> : <Badge tone="neutral">Finalizada</Badge>} />;
  }

  return <Page>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {spaces.map(item => <Card key={item.id} style={{ flexBasis: '46%', flexGrow: 1, padding: 14, gap: 8 }}>
        <IconTile icon={item.icon} tone="purple" />
        <T variant="title">{item.name}</T>
        <T variant="small" tint={color.muted}>{item.detail}</T>
        <Button label="Ver horarios" variant="outline" onPress={() => setSpace(item)} />
      </Card>)}
    </View>
    <Section title={role === 'admin' ? 'Reservas de la comunidad' : 'Mis próximas reservas'}>
      {upcoming.length ? <Card>{upcoming.map(item => row(item, true))}</Card> : <Empty title="Sin reservas próximas" icon="clock" />}
    </Section>
    {earlier.length > 0 && <Section title="Histórico de reservas"><Card>{earlier.map(item => row(item, false))}</Card></Section>}
    {space && <Book change={change} data={data} properties={properties} role={role} scope={scope} space={space} close={() => setSpace(undefined)} />}
    {cancel && <Sheet title="Cancelar reserva" close={() => setCancel(undefined)}>
      <T>¿Quieres liberar el turno de las {cancel.time} del {formatDate(cancel.date)}?</T>
      <Button label="Cancelar reserva" variant="danger" onPress={() => {
        change(current => ({ ...current, reservations: current.reservations.filter(item => item.id !== cancel.id) }), 'Reserva cancelada');
        setCancel(undefined);
      }} />
    </Sheet>}
  </Page>;
}
