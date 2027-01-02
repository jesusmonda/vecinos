import { useState } from 'react';
import { View } from 'react-native';
import { InlineBack } from '@/components/navigation';
import { updateEntry } from '@/data/entries';
import { useScreenState, type ScreenState } from '@/data/use-screen-state';
import { DateField } from '@/components/date-field';
import { Discussion } from '@/components/discussion';
import { DetailFact, EntryForm, EntryList, EntrySummary } from '@/components/entries';
import { Select, options } from '@/components/forms';
import { Page } from '@/components/page';
import { Badge, Button, Card, Row, Section, T } from '@/components/ui';
import type { Property } from '@/data/model';
import { houseAuthor, unitLabel, visibleProperties } from '@/data/access';
import { postCategories } from '@/data/labels';
import type { Post } from '@/data/model';
import { atDay, formatDate, id, now, offsetDay, relativeTime } from '@/data/time';
import { useEntries } from '@/data/use-entries';

export default function PostsPageScreen() {
  const { change, data, properties, role, scope, user } = useScreenState();
  const { entries, selected, creating, close, publish } = useEntries('posts', { data, scope, role, change });

  return <><InlineBack /><Page key={selected?.id}>
    {selected ? <>
      <EntrySummary houses={data.properties} kind="posts" entry={selected} />
      {selected.category === 'event' && selected.date && <DetailFact icon="clock" label="Horario"
        value={`${formatDate(selected.date)} · ${formatDate(selected.date, { hour: '2-digit', minute: '2-digit' })}${selected.endDate ? ` – ${formatDate(selected.endDate, { hour: '2-digit', minute: '2-digit' })}` : ''}`} />}
      {selected.category === 'event' && <EventAttendance key={`attendance-${selected.id}`} post={selected}
        houses={visibleProperties(data, 'admin', scope)}
        ownHouses={role === 'owner' ? properties : []}
        onRespond={(propertyId, attending) => change(current => updateEntry(current, 'posts', selected.id, entry => ({
          ...entry, attendance: [
            ...(entry.attendance ?? []).filter(response => response.propertyId !== propertyId),
            { propertyId, attending },
          ],
        })), 'Confirmación actualizada')} />}
      <Discussion houses={data.properties} key={`discussion-${selected.id}`} collection="posts" comments={selected.comments} onAdd={text => {
        const comment = { id: id(), author: user.name, text, at: now() };
        change(current => updateEntry(current, 'posts', selected.id, entry => ({
          ...entry, comments: [...(entry.comments ?? []), comment],
        })));
      }} />
    </> : <>
      <EntryList kind="posts" entries={entries} detail={entry => `${houseAuthor(entry.author, data.properties)} · ${postCategories[entry.category]} · ${relativeTime(entry.created)}`} />
      {creating && <PostForm properties={properties} scope={scope} user={user} close={close} publish={publish} />}
    </>}
  </Page></>;
}

function EventAttendance({ post, houses, ownHouses, onRespond }: {
  post: Post; houses: Property[]; ownHouses: Property[];
  onRespond: (propertyId: string, attending: boolean) => boolean;
}) {
  const [propertyId, setPropertyId] = useState(ownHouses[0]?.id ?? '');
  const responses = post.attendance ?? [];
  const response = responses.find(item => item.propertyId === propertyId)?.attending;
  const attending = responses.filter(item => item.attending).length;
  return <Section title="Asistencia">
    {!!ownHouses.length && <Card style={{ padding: 14, gap: 10 }}>
      {ownHouses.length > 1 ? <Select label="Vivienda" value={propertyId} onChange={setPropertyId}
        options={ownHouses.map(house => ({ value: house.id, label: unitLabel(house.label) }))} /> :
        <T variant="title">{unitLabel(ownHouses[0].label)}</T>}
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        <Button label="Asistiré" icon="check" variant={response === true ? 'solid' : 'outline'} onPress={() => onRespond(propertyId, true)} />
        <Button label="No asistiré" icon="x" variant={response === false ? 'solid' : 'outline'} onPress={() => onRespond(propertyId, false)} />
      </View>
    </Card>}
    <Card>
      <T variant="title" style={{ padding: 14 }}>{attending} asistirán · {responses.length - attending} no asistirán</T>
      {responses.map(item => {
        const house = houses.find(property => property.id === item.propertyId);
        return house ? <Row key={item.propertyId} icon="home" title={unitLabel(house.label)}
          end={<Badge tone={item.attending ? 'green' : 'neutral'}>{item.attending ? 'Asiste' : 'No asiste'}</Badge>} /> : null;
      })}
      {!responses.length && <T style={{ padding: 14 }}>Todavía no hay confirmaciones.</T>}
    </Card>
  </Section>;
}

function PostForm({ close, publish, scope, user , properties }: { close: () => void; publish: (post: Post) => void; } & Pick<ScreenState, 'scope' | 'user'> & { properties: ScreenState['properties'] }) {
  const [category, setCategory] = useState<Post['category']>('general');
  const [day, setDay] = useState(() => offsetDay(1));
  const [start, setStart] = useState('18:00');
  const [end, setEnd] = useState('19:00');

  return <EntryForm properties={properties} scope={scope} user={user} kind="posts" close={close}
    submit={entry => {
      if (category !== 'event') { publish({ ...entry, category, comments: [] }); return; }
      if (end <= start) return 'La hora de fin debe ser posterior a la de inicio.';
      publish({ ...entry, category, date: atDay(day, start).toISOString(), endDate: atDay(day, end).toISOString(), comments: [] });
    }}>
    <Select label="Categoría" value={category} onChange={setCategory} options={options(postCategories)} />
    {category === 'event' && <>
      <DateField label="Día" value={day} onChange={setDay} />
      <DateField label="Hora de inicio" value={start} onChange={setStart} time />
      <DateField label="Hora de fin" value={end} onChange={setEnd} time />
    </>}
  </EntryForm>;
}
