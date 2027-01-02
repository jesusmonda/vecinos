import { EntryForm, EntryList, EntrySummary } from '@/components/entries';
import { View, StyleSheet } from 'react-native';
import { Page } from '@/components/page';
import { color } from '@/components/theme';
import { Button, Icon, T } from '@/components/ui';
import { normalizeEmail, ownerEmail, visibleProperties } from '@/data/access';
import type { Circular } from '@/data/model';
import { updateEntry } from '@/data/entries';
import { InlineBack } from '@/components/navigation';
import { useScreenState, type ScreenState } from '@/data/use-screen-state';
import { relativeTime } from '@/data/time';
import { useEntries } from '@/data/use-entries';

export default function CircularsPageScreen() {
  const { change, data, role, scope, user , properties } = useScreenState();
  const { entries, selected, creating, close, publish } = useEntries('circulars', { data, scope, role, change });

  return <><InlineBack /><Page key={selected?.id}>
    {selected ? <>
      <EntrySummary houses={data.properties} kind="circulars" entry={selected} />
      <CircularDetail change={change} data={data} role={role} scope={scope} circular={selected} />
    </> : <>
      <EntryList kind="circulars" entries={entries}
        detail={entry => role === 'owner' && !entry.readers.includes(role) ? 'Lectura pendiente' : relativeTime(entry.created)} />
      {creating && <EntryForm properties={properties} scope={scope} user={user} kind="circulars" close={close}
        submit={entry => publish({ ...entry, readers: ['admin'] }, { text: entry.text, mobile: true })} />}
    </>}
  </Page></>;
}

function CircularDetail({ circular, change, data, role, scope }: { circular: Circular; } & Pick<ScreenState, 'change' | 'data' | 'role' | 'scope'>) {
  const read = circular.readers.includes(role);
  const owners = [...new Set(visibleProperties(data, 'admin', scope).map(property => normalizeEmail(property.email)))];
  const confirmed = owners.includes(ownerEmail) && circular.readers.includes('owner') ? 1 : 0;
  function confirm() {
    change(current => {
      const updated = updateEntry(current, 'circulars', circular.id, entry =>
        entry.readers.includes(role) ? entry : { ...entry, readers: [...entry.readers, role] },
      );
      return {
        ...updated,
        notices: updated.notices.map(item => item.targetId === circular.id && !item.readBy.includes(role)
          ? { ...item, readBy: [...item.readBy, role] } : item),
      };
    }, 'Lectura confirmada');
  }
  if (role !== 'admin') return read
    ? <View style={styles.status}><Icon name="check-circle" tint={color.green} size={18} /><T tint={color.green}>Lectura confirmada</T></View>
    : <Button label="Confirmar lectura" icon="check-circle" onPress={confirm} />;
  const progress = owners.length ? confirmed / owners.length : 0;
  return <View style={styles.section}>
    <View style={styles.status}>
      <Icon name="check-circle" tint={color.green} size={19} />
      <T variant="title">Lecturas confirmadas</T>
    </View>
    <T variant="small" tint={color.muted}>{confirmed} de {owners.length} propietarios</T>
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: Math.max(owners.length, 1), now: confirmed }} style={styles.track}>
      <View style={[styles.fill, { width: `${progress * 100}%` }]} />
    </View>
  </View>;
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  track: { height: 5, borderRadius: 3, backgroundColor: color.line, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: color.green, borderRadius: 3 },
});
