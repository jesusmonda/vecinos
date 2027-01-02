import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Field, Select, options } from '@/components/forms';
import { color } from '@/components/theme';
import { Badge, Button, Card, Section, T } from '@/components/ui';
import { visibleProperties } from '@/data/access';
import type { Poll } from '@/data/model';
import { updateEntry } from '@/data/entries';
import { InlineBack } from '@/components/navigation';
import { useScreenState, type ScreenState } from '@/data/use-screen-state';
import { atDay, dateTime, isClosed, offsetDay } from '@/data/time';

import { DateAndTime } from '@/components/date-field';
import { EntryForm, EntryList, EntrySummary } from '@/components/entries';
import { Page } from '@/components/page';
import { useEntries } from '@/data/use-entries';

export default function PollsPageScreen() {
  const { change, data, properties, role, scope, user } = useScreenState();
  const { entries, selected, creating, close, publish } = useEntries('polls', { data, scope, role, change });
  const openPolls = entries.filter(poll => !isClosed(poll.end));
  const history = entries.filter(poll => isClosed(poll.end));

  return <><InlineBack /><Page key={selected?.id}>
    {selected ? <>
      <EntrySummary houses={data.properties} kind="polls" entry={selected} />
      <PollDetail change={change} data={data} properties={properties} role={role} scope={scope} key={selected.id} poll={selected} />
    </> : <>
      <Section title="Votaciones abiertas">
        <EntryList kind="polls" entries={openPolls} detail={poll => 'Cierre · ' + dateTime(poll.end)} end={() => <Badge>Abierta</Badge>} />
      </Section>
      <Section title="Histórico de resultados">
        <EntryList kind="polls" entries={history} detail={poll => 'Cierre · ' + dateTime(poll.end)} end={() => <Badge tone="neutral">Finalizada</Badge>} />
      </Section>
      {creating && <PollForm properties={properties} scope={scope} user={user} close={close} publish={poll => publish(poll, { text: 'Encuesta abierta a votación.' })} />}
    </>}
  </Page></>;
}

function PollForm({ close, publish, scope, user , properties }: { close: () => void; publish: (poll: Poll) => void; } & Pick<ScreenState, 'scope' | 'user'> & { properties: ScreenState['properties'] }) {
  const [end, setEnd] = useState(() => atDay(offsetDay(1), '18:00').toISOString());
  const [choices, setChoices] = useState('');
  const [privacy, setPrivacy] = useState<'anonymous' | 'named'>('anonymous');

  return <EntryForm properties={properties} scope={scope} user={user} kind="polls" close={close} submit={entry => {
    const choicesList = choices.split('\n').map(option => option.trim()).filter(Boolean);
    if (choicesList.length < 2 || new Set(choicesList.map(option => option.toLowerCase())).size !== choicesList.length) {
      return 'Añade al menos dos opciones distintas.';
    }
    if (choicesList.length > 10) return 'Puedes incluir hasta diez opciones.';
    if (isClosed(end)) return 'El cierre debe ser posterior al momento actual.';
    publish({ ...entry, end, options: choicesList, counts: choicesList.map(() => 0), voted: [], anonymous: privacy === 'anonymous' });
  }}>
    <DateAndTime label="Fecha de cierre" value={end} onChange={setEnd} />
    <Field label="Opciones de voto" placeholder={'A favor\nEn contra\nAbstención'} multiline value={choices} onChangeText={setChoices} />
    <Select label="Votación anónima" value={privacy} onChange={setPrivacy} options={options({ anonymous: 'Sí', named: 'No' })} />
    <T variant="small" tint={color.muted}>Cada propiedad puede emitir un voto. Los resultados se muestran cuando termina la encuesta.</T>
  </EntryForm>;
}

function Results({ poll, data }: { poll: Poll; } & Pick<ScreenState, 'data'>) {
  const total = poll.counts.reduce((sum, count) => sum + count, 0);
  return <Section title="Resultados">
    <Card style={{ gap: 11, padding: 16 }}>
      <T tint={color.muted}>{total} {total === 1 ? 'voto emitido' : 'votos emitidos'}</T>
      {poll.options.map((option, index) => {
        const percentage = total ? Math.round((poll.counts[index] ?? 0) * 100 / total) : 0;
        return <View key={option} style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 7 }}>
            <T variant="title">{option}</T><T variant="small" tint={color.muted}>{poll.counts[index] ?? 0} · {percentage} %</T>
          </View>
          <View style={{ height: 7, borderRadius: 5, backgroundColor: color.mint }}>
            <View style={{ height: 7, borderRadius: 5, backgroundColor: color.green, width: `${percentage}%` }} />
          </View>
        </View>;
      })}
      {!poll.anonymous && Object.entries(poll.namedVotes ?? {}).map(([propertyId, index]) =>
        <T key={propertyId} variant="small" tint={color.muted}>{data.properties.find(property => property.id === propertyId)?.label ?? propertyId} · {poll.options[index]}</T>
      )}
    </Card>
  </Section>;
}

function PollDetail({ poll, change, data, properties, role, scope }: { poll: Poll; } & Pick<ScreenState, 'change' | 'data' | 'properties' | 'role' | 'scope'>) {
  const [choice, setChoice] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [closed, setClosed] = useState(() => isClosed(poll.end));
  const eligible = properties.filter(property => !poll.voted.includes(property.id));
  const property = eligible.find(item => item.id === propertyId) ?? eligible[0];

  useEffect(() => {
    const remaining = new Date(poll.end).getTime() - Date.now();
    if (remaining <= 0) { setClosed(true); return; }
    setClosed(false);
    const interval = setInterval(() => {
      if (isClosed(poll.end)) { setClosed(true); clearInterval(interval); }
    }, Math.min(remaining + 25, 30000));
    return () => clearInterval(interval);
  }, [poll.end]);

  function vote() {
    const index = poll.options.indexOf(choice);
    if (!property || index < 0 || role !== 'owner') return;
    const changed = change(data => {
      const current = data.polls.find(item => item.id === poll.id);
      if (!current || isClosed(current.end)) return 'La votación ha terminado.';
      if (!visibleProperties(data, role, scope).some(item => item.id === property.id)) return 'Vivienda no disponible.';
      if (current.voted.includes(property.id)) return 'Esta vivienda ya ha votado.';
      return updateEntry(data, 'polls', poll.id, entry => ({
        ...entry,
        voted: [...entry.voted, property.id],
        counts: entry.counts.map((count, item) => item === index ? count + 1 : count),
        namedVotes: entry.anonymous ? undefined : { ...entry.namedVotes, [property.id]: index },
      }));
    }, 'Voto registrado');
    if (changed) { setChoice(''); setPropertyId(''); }
  }

  return <>
    <Card style={{ gap: 10, padding: 16 }}>
      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
        <Badge tone={closed ? 'neutral' : 'green'}>{closed ? 'Finalizada' : 'Abierta'}</Badge>
        <Badge tone="purple">{poll.anonymous ? 'Votación anónima' : 'Votación nominal'}</Badge>
      </View>
      <T tint={color.muted}>Cierre · {dateTime(poll.end)}</T>
      {!closed && <T variant="small" tint={color.muted}>Los resultados estarán disponibles al cerrar la encuesta.</T>}
    </Card>
    {closed ? <Results data={data} poll={poll} /> : role === 'owner' && <Section title="Emitir un voto">
      <Card style={{ gap: 14, padding: 16 }}>
        {!property ? <T>Ya has votado por todas tus viviendas.</T> : <>
          <Select label="Vivienda" value={property.id} onChange={setPropertyId} options={eligible.map(item => ({ value: item.id, label: item.label }))} />
          <Select label="Tu voto" value={choice} onChange={setChoice} options={poll.options.map(option => ({ value: option, label: option }))} />
          <Button label="Confirmar voto" icon="check" disabled={!choice} onPress={vote} style={{ alignSelf: 'flex-start' }} />
        </>}
      </Card>
    </Section>}
  </>;
}
