import { useState } from 'react';
import { InlineBack } from '@/components/navigation';
import { useScreenState } from '@/data/use-screen-state';
import { View } from 'react-native';
import { DetailFact, EntryForm, EntryList, EntrySummary } from '@/components/entries';
import { Field } from '@/components/forms';
import { Page } from '@/components/page';
import { Badge } from '@/components/ui';
import { alertContext } from '@/data/alert-context';
import type { Alert, Property } from '@/data/model';
import { useEntries } from '@/data/use-entries';

function AlertDetail({ alert, houses }: { alert: Alert; houses: Property[] }) {
  const { location, schedule } = alertContext(alert);
  const meta = location || schedule ? <View style={{ gap: 14 }}>
    {location && <DetailFact icon="map-pin" label="Ubicación" value={location} />}
    {schedule && <DetailFact icon="clock" label="Horario" value={schedule} />}
  </View> : undefined;
  return <EntrySummary houses={houses} kind="alerts" entry={alert} meta={meta} />;
}

export default function AlertsPageScreen() {
  const { change, data, role, scope, user , properties } = useScreenState();
  const { entries, selected, creating, close, publish } = useEntries('alerts', { data, scope, role, change });
  const [location, setLocation] = useState('');
  const [schedule, setSchedule] = useState('');

  return <><InlineBack /><Page key={selected?.id}>
    {selected ? <AlertDetail alert={selected} houses={data.properties} /> : <>
      <EntryList kind="alerts" entries={entries} end={() => <Badge tone="red">Urgente</Badge>} />
      {creating && <EntryForm properties={properties} scope={scope} user={user} kind="alerts" close={close} submit={entry => {
        publish({ ...entry, location: location.trim() || undefined, schedule: schedule.trim() || undefined }, { text: entry.text, mobile: true });
        setLocation(''); setSchedule('');
      }}>
        <Field label="Ubicación (opcional)" value={location} onChangeText={setLocation} />
        <Field label="Horario (opcional)" value={schedule} onChangeText={setSchedule} />
      </EntryForm>}
    </>}
  </Page></>;
}
