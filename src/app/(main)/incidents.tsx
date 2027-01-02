import { houseAuthor } from '@/data/access';
import { useState } from 'react';
import { Image, View } from 'react-native';
import { DetailFact, EntryForm, EntryList, EntrySummary } from '@/components/entries';
import { Field, FileField, Select, options } from '@/components/forms';
import { Page } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Button, IconTile, Rule, Section, T } from '@/components/ui';
import { incidentStatuses } from '@/data/labels';
import type { Attachment, Incident, IncidentStatus, Property } from '@/data/model';
import { updateEntry } from '@/data/entries';
import { InlineBack } from '@/components/navigation';
import { useScreenState, type ScreenState } from '@/data/use-screen-state';
import { relativeTime } from '@/data/time';
import { currentIncidentStatus, displayIncidentHistory, incidentUpdate } from '@/data/incident-history';
import { useEntries } from '@/data/use-entries';

export default function IncidentsPageScreen() {
  const { change, data, role, scope, user , properties } = useScreenState();
  const { entries, selected, creating, close, publish } = useEntries('incidents', { data, scope, role, change });
  const [filter, setFilter] = useState<IncidentStatus | 'all'>('all');
  const visible = filter === 'all' ? entries : entries.filter(incident => currentIncidentStatus(incident) === filter);

  return <><InlineBack /><Page key={selected?.id}>
    {selected ? <>
      <EntrySummary houses={data.properties} kind="incidents" entry={selected} meta={<View style={{ gap: 9 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Badge tone={currentIncidentStatus(selected) === 'resolved' ? 'green' : 'amber'}>{incidentStatuses[currentIncidentStatus(selected)]}</Badge>
        </View>
        <DetailFact icon="map-pin" label="Ubicación" value={selected.place} />
      </View>} />
      <IncidentDetail houses={data.properties} change={change} role={role} user={user} key={selected.id} incident={selected} />
    </> : <>
      <Select label="Estado" value={filter} onChange={setFilter} options={options({ all: 'Todas', ...incidentStatuses })} />
      <EntryList kind="incidents" entries={visible} detail={entry => `${entry.place} · ${incidentStatuses[currentIncidentStatus(entry)]}`} />
      {creating && <IncidentForm properties={properties} scope={scope} user={user} close={close} publish={publish} />}
    </>}
  </Page></>;
}

function IncidentForm({ close, publish, scope, user , properties }: { close: () => void; publish: (incident: Incident) => void; } & Pick<ScreenState, 'scope' | 'user'> & { properties: ScreenState['properties'] }) {
  const [place, setPlace] = useState('');

  return <EntryForm properties={properties} scope={scope} user={user} kind="incidents" close={close} attachment="image" submit={entry => {
    if (!place.trim()) return 'Indica el lugar.';
    publish({ ...entry, place: place.trim(), status: 'in-progress', history: [incidentUpdate('in-progress', entry.author, entry.text, entry.created)] });
  }}>
    <Field label="Lugar" value={place} onChangeText={setPlace} />
  </EntryForm>;
}

function IncidentDetail({ incident, houses, change, role, user }: { incident: Incident; houses: Property[]; } & Pick<ScreenState, 'change' | 'role' | 'user'>) {
  const history = displayIncidentHistory(incident);
  const [status, setStatus] = useState(currentIncidentStatus(incident));
  const [note, setNote] = useState('');
  const [files, setFiles] = useState<Attachment[]>([]);
  const [editing, setEditing] = useState(false);
  function close() {
    setStatus(currentIncidentStatus(incident));
    setNote('');
    setFiles([]);
    setEditing(false);
  }
  function save() {
    const text = note.trim();
    if (!text) return;
    const nextStatus = status;
    const update = incidentUpdate(nextStatus, user.name, text);
    const saved = change(data => updateEntry(data, 'incidents', incident.id, entry => ({
      ...entry, status: nextStatus, history: [update, ...displayIncidentHistory(entry)], files: [...(entry.files ?? []), ...files],
    })), 'Seguimiento actualizado');
    if (saved) close();
  }
  return <>
    {!!incident.files?.some(file => file.image && file.uri) && <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
      {incident.files.filter(file => file.image && file.uri).map((file, index) => <Image key={index} source={{ uri: file.uri }}
        accessibilityLabel={file.name} style={{ width: 140, height: 105, borderRadius: 9, backgroundColor: color.mint }} />)}
    </View>}
    <Section title="Historial" action={!editing &&
      <Button label="Comentar" icon="message-square" variant="plain" onPress={() => { setStatus(currentIncidentStatus(incident)); setEditing(true); }} />}>
      <View style={{ gap: 16 }}>
        {history.map((item, index) => <View key={item.id} style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ alignItems: 'center' }}>
            <IconTile icon={item.status === 'resolved' ? 'check-circle' : item.status === 'in-progress' ? 'tool' : 'flag'}
              tone={item.status === 'resolved' ? 'green' : item.status === 'in-progress' ? 'amber' : 'blue'} size={36} />
            {index < history.length - 1 && <View style={{ width: 1, flex: 1, backgroundColor: color.line, marginTop: 5 }} />}
          </View>
          <View style={{ flex: 1, gap: 5, paddingBottom: 8 }}>
            <Badge tone={item.status === 'resolved' ? 'green' : item.status === 'in-progress' ? 'amber' : 'blue'}>
              {incidentStatuses[item.status]}
            </Badge>
            <T>{item.text}</T>
            <T variant="small" tint={color.muted}>{houseAuthor(item.author, houses)} · {relativeTime(item.at)}</T>
          </View>
        </View>)}
        {editing && <>
          <Rule />
          <Select label="Estado de esta actualización" value={status} options={options(incidentStatuses)} onChange={setStatus} />
          <Field label="Comentario" value={note} onChangeText={setNote} multiline maxLength={1000} />
          {role === 'admin' && <FileField label="Adjuntar imagen" files={files} onChange={setFiles} image />}
          <Button label="Añadir comentario" disabled={!note.trim()}
            icon="check" onPress={save} style={{ alignSelf: 'flex-start' }} />
          <Button label="Cancelar" variant="plain" onPress={close} />
        </>}
      </View>
    </Section>
  </>;
}
