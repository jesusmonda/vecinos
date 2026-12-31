import { useState } from 'react';
import { Image, View } from 'react-native';
import { Timeline } from '@/components/discussion';
import { AddEntryButton, EntryForm, EntryList, EntrySummary } from '@/components/entries';
import { Field, FileField, Select, options } from '@/components/forms';
import { Page, PageTitle } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Button, Card, Section, T } from '@/components/ui';
import { incidentPriorities, incidentStatuses } from '@/data/labels';
import type { Attachment, Incident, IncidentStatus } from '@/data/model';
import { updateEntry, useDemo } from '@/data/store';
import { id, now } from '@/data/time';
import { useEntries } from '@/data/use-entries';

export default function IncidentsPage() {
  const { entries, selected, creating, open, close, publish } = useEntries('incidents');
  const [filter, setFilter] = useState<IncidentStatus | 'all'>('all');
  const visible = filter === 'all' ? entries : entries.filter(incident => incident.status === filter);

  return <Page key={selected?.id}>
    {selected ? <>
      <EntrySummary kind="incidents" entry={selected} />
      <IncidentDetail key={selected.id} incident={selected} />
    </> : <>
      <PageTitle feature="incidents" action={<AddEntryButton kind="incidents" onPress={open} />} />
      <Select label="Estado" value={filter} onChange={setFilter} options={options({ all: 'Todas', ...incidentStatuses })} />
      <EntryList kind="incidents" entries={visible} detail={entry => entry.place + ' · ' + incidentStatuses[entry.status]} />
      {creating && <IncidentForm close={close} publish={publish} />}
    </>}
  </Page>;
}

function IncidentForm({ close, publish }: { close: () => void; publish: (incident: Incident) => void }) {
  const [place, setPlace] = useState('');
  const [priority, setPriority] = useState<Incident['priority']>('normal');

  return <EntryForm kind="incidents" close={close} attachment="image" submit={entry => {
    if (!place.trim()) return 'Indica el lugar.';
    publish({ ...entry, place: place.trim(), status: 'open', priority, history: [] });
  }}>
    <Field label="Lugar" value={place} onChangeText={setPlace} />
    <Select label="Prioridad" value={priority} onChange={setPriority} options={options(incidentPriorities)} />
  </EntryForm>;
}

function IncidentDetail({ incident }: { incident: Incident }) {
  const { role, change, user } = useDemo();
  const [status, setStatus] = useState(incident.status);
  const [note, setNote] = useState('');
  const [files, setFiles] = useState<Attachment[]>([]);
  function save() {
    const text = note.trim();
    if (!text && status === incident.status && !files.length) return;
    const history = {
      id: id(), author: user.name, text: [status !== incident.status ? `Estado actualizado a «${incidentStatuses[status]}».` : '', text, files.length ? 'Se han adjuntado imágenes.' : ''].filter(Boolean).join(' '), at: now(),
    };
    change(data => updateEntry(data, 'incidents', incident.id, entry => ({
      ...entry, status, history: [history, ...entry.history], files: [...(entry.files ?? []), ...files],
    })), 'Seguimiento actualizado');
    setNote('');
    setFiles([]);
  }
  return <>
    <Card style={{ padding: 16, gap: 8 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        <Badge tone={incident.status === 'resolved' ? 'green' : 'amber'}>{incidentStatuses[incident.status]}</Badge>
        <Badge tone={incident.priority === 'high' ? 'red' : 'neutral'}>Prioridad {incidentPriorities[incident.priority].toLowerCase()}</Badge>
      </View>
      <T tint={color.muted}>{incident.place}</T>
    </Card>
    {!!incident.files?.some(file => file.image && file.uri) && <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
      {incident.files.filter(file => file.image && file.uri).map((file, index) => <Image key={index} source={{ uri: file.uri }}
        accessibilityLabel={file.name} style={{ width: 140, height: 105, borderRadius: 9, backgroundColor: color.mint }} />)}
    </View>}
    <Section title="Evolución">
      <Card style={{ padding: 16, gap: 14 }}>
        <Timeline comments={incident.history} empty="Todavía no hay actualizaciones." />
        {role === 'admin' && <>
          <Select label="Cambiar estado" value={status} options={options(incidentStatuses)} onChange={setStatus} />
          <Field label="Nota de seguimiento" value={note} onChangeText={setNote} multiline maxLength={1000} />
          <FileField label="Adjuntar imagen" files={files} onChange={setFiles} image />
          <Button label="Actualizar incidencia" disabled={status === incident.status && !note.trim() && !files.length} icon="save" onPress={save} style={{ alignSelf: 'flex-start' }} />
        </>}
      </Card>
    </Section>
  </>;
}
