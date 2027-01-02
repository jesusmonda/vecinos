import { useState } from 'react';
import { inScope, unitLabel } from '@/data/access';
import { View } from 'react-native';
import { DateAndTime } from '@/components/date-field';
import { Discussion } from '@/components/discussion';
import { EntryForm, EntryList, EntrySummary } from '@/components/entries';
import { Attachments, ErrorText, Field, FileField, Sheet } from '@/components/forms';
import { go } from '@/components/navigation';
import { Page } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Button, Card, Row, Section, T } from '@/components/ui';
import type { Attachment, Meeting } from '@/data/model';
import { activateNotifications, scheduleNotice } from '@/data/notifications';
import { updateEntry } from '@/data/entries';
import { InlineBack } from '@/components/navigation';
import { useScreenState, type ScreenState } from '@/data/use-screen-state';
import { atDay, dateTime, dayKey, id, now, offsetDay } from '@/data/time';
import { useEntries } from '@/data/use-entries';

export default function MeetingsPageScreen() {
  const { change, data, properties, role, scope, toast, user } = useScreenState();
  const { entries, selected, creating, close, publish } = useEntries('meetings', { data, scope, role, change });

  return <><InlineBack /><Page key={selected?.id}>
    {selected ? <>
      <EntrySummary houses={data.properties} kind="meetings" entry={selected} />
      <MeetingDetail change={change} data={data} properties={properties} role={role} scope={scope} toast={toast} user={user} key={selected.id} meeting={selected} />
    </> : <>
      <EntryList kind="meetings" entries={entries} detail={meeting => `${dateTime(meeting.date)} · ${meeting.place}`} />
      {creating && <MeetingForm properties={properties} data={data} scope={scope} user={user} close={close} publish={meeting => publish(meeting, { text: meeting.text, mobile: true })} />}
    </>}
  </Page></>;
}

function MeetingForm({ close, publish, data, scope, user , properties }: { close: () => void; publish: (meeting: Meeting) => void; } & Pick<ScreenState, 'data' | 'scope' | 'user'> & { properties: ScreenState['properties'] }) {
  const polls = inScope(data.polls, scope);
  const [date, setDate] = useState(() => atDay(offsetDay(1), '19:00').toISOString());
  const [place, setPlace] = useState('');
  const [agenda, setAgenda] = useState('');
  const [pollIds, setPollIds] = useState<string[]>([]);

  return <EntryForm properties={properties} scope={scope} user={user} kind="meetings" close={close} submit={entry => {
    if (!place.trim()) return 'Indica el lugar.';
    if (!agenda.trim()) return 'Añade el orden del día.';
    publish({ ...entry, date, place: place.trim(), agenda: agenda.trim(), attendance: [], pollIds });
  }}>
    <DateAndTime value={date} onChange={setDate} />
    <Field label="Lugar" value={place} onChangeText={setPlace} />
    <Field label="Orden del día" placeholder="Un punto por línea" multiline value={agenda} onChangeText={setAgenda} />
    {polls.length > 0 && <View style={{ gap: 5 }}>
      <T variant="small">Encuestas asociadas</T>
      {polls.map(poll => {
        const selected = pollIds.includes(poll.id);
        return <Button key={poll.id} label={poll.title} variant={selected ? 'solid' : 'outline'} icon={selected ? 'check' : 'plus'}
          onPress={() => setPollIds(selected ? pollIds.filter(value => value !== poll.id) : [...pollIds, poll.id])} />;
      })}
    </View>}
  </EntryForm>;
}

function RecordAttendance({ meeting, close, change, properties }: { meeting: Meeting; close: () => void; } & Pick<ScreenState, 'change' | 'properties'>) {
  const [present, setPresent] = useState(meeting.attendance);
  const [conclusions, setConclusions] = useState(meeting.conclusions ?? '');
  const [minutes, setMinutes] = useState<Attachment[]>(meeting.minutes ?? []);
  const [error, setError] = useState('');
  function save(finalized: boolean) {
    if (finalized && (!conclusions.trim() || !minutes.length)) {
      setError('Adjunta un acta en PDF y escribe las conclusiones.');
      return;
    }
    const saved = change(current => updateEntry(current, 'meetings', meeting.id, value => ({
      ...value, attendance: present, conclusions: conclusions.trim(), minutes,
      finalized: value.finalized || finalized,
    })), finalized ? 'Acta publicada' : 'Asistencia guardada');
    if (saved) close();
  }
  return <Sheet title="Asistencia y acta" close={close}>
    <T variant="title">Propiedades asistentes · {present.length}</T>
    {properties.map(property => {
      const selected = present.includes(property.id);
      return <Button key={property.id} icon={selected ? 'check' : 'plus'} label={unitLabel(property.label)}
        variant={selected ? 'solid' : 'outline'}
        onPress={() => setPresent(selected ? present.filter(item => item !== property.id) : [...present, property.id])} />;
    })}
    <Field label="Conclusiones" value={conclusions} onChangeText={setConclusions} multiline />
    <FileField label="Adjuntar acta en PDF" files={minutes} onChange={setMinutes} />
    <ErrorText message={error} />
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
      {!meeting.finalized && <Button label="Guardar asistencia" variant="outline" onPress={() => save(false)} />}
      <Button label={meeting.finalized ? 'Actualizar acta' : 'Publicar acta'} icon="check" onPress={() => save(true)} />
    </View>
  </Sheet>;
}

function MeetingDetail({ meeting, change, data, properties, role, scope, toast, user }: { meeting: Meeting; } & Pick<ScreenState, 'change' | 'data' | 'properties' | 'role' | 'scope' | 'toast' | 'user'>) {
  const [editing, setEditing] = useState(false);
  const [reminderSet, setReminderSet] = useState(false);
  const future = new Date(meeting.date).getTime() > Date.now();
  const meetingDay = dayKey(new Date(meeting.date)) === dayKey();
  const polls = inScope(data.polls, scope).filter(item => meeting.pollIds?.includes(item.id));
  const present = data.properties.filter(property => meeting.attendance.includes(property.id));

  async function remind() {
    try {
      if (!(await activateNotifications())) { toast('Activa las notificaciones de la aplicación en un dispositivo móvil.'); return; }
      const start = new Date(meeting.date).getTime();
      const scheduledTime = Math.max(start - 60 * 60 * 1000, Date.now() + 1000);
      if (scheduledTime >= start) { toast('La junta está a punto de empezar.'); return; }
      const saved = await scheduleNotice(meeting.title, meeting.place, new Date(scheduledTime));
      if (saved) setReminderSet(true);
      toast(saved ? 'Recordatorio programado en este dispositivo' : 'No se pudo programar el recordatorio.');
    } catch { toast('No se pudo programar el recordatorio.'); }
  }

  return <>
    <Card style={{ padding: 16, gap: 9, alignItems: 'flex-start' }}>
      <Badge tone={meeting.finalized ? 'neutral' : 'purple'}>{meeting.finalized ? 'Acta publicada' : future ? 'Convocada' : 'Celebrada'}</Badge>
      <T variant="title">{dateTime(meeting.date)} · {meeting.place}</T>
      {future && <Button label={reminderSet ? 'Recordatorio programado' : 'Recordarme la junta'} icon="bell" variant="outline" disabled={reminderSet} onPress={() => void remind()} />}
    </Card>
    <Section title="Orden del día">
      <Card style={{ padding: 16, gap: 7 }}>
        {meeting.agenda.split('\n').filter(Boolean).map((text, index) => <T key={index}>{index + 1}. {text}</T>)}
      </Card>
    </Section>
    {polls.length > 0 && <Section title="Encuestas asociadas">
      <Card>{polls.map(poll => <Row key={poll.id} icon="bar-chart-2" tone="purple" title={poll.title} onPress={() => go('polls', poll.id)} />)}</Card>
    </Section>}
    <Section title="Asistencia y acta" action={role === 'admin' && (!future || meetingDay) &&
      <Button label="Registrar asistencia y acta" icon="edit-2" variant="outline" onPress={() => setEditing(true)} />}>
      <Card style={{ padding: 16, gap: 8 }}>
        <T variant="title">{present.length} {present.length === 1 ? 'propiedad asistente' : 'propiedades asistentes'}</T>
        {present.length > 0 && <T tint={color.muted}>{present.map(property => property.label).join(' · ')}</T>}
        {meeting.finalized ? <><T>{meeting.conclusions}</T><Attachments files={meeting.minutes} /></> :
          <T tint={color.muted}>El acta estará disponible cuando la publique administración.</T>}
      </Card>
    </Section>
    <Discussion houses={data.properties} collection="meetings" comments={meeting.comments} allow={future} onAdd={text => {
      const comment = { id: id(), author: user.name, text, at: now() };
      change(current => updateEntry(current, 'meetings', meeting.id, entry => ({
        ...entry, comments: [...(entry.comments ?? []), comment],
      })));
    }} />
    {editing && <RecordAttendance change={change} properties={properties} meeting={meeting} close={() => setEditing(false)} />}
  </>;
}
