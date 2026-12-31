import { AddEntryButton, EntryForm, EntryList, EntrySummary } from '@/components/entries';
import { Page, PageTitle } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Button, Card, T } from '@/components/ui';
import { normalizeEmail, ownerEmail, visibleProperties } from '@/data/access';
import type { Circular } from '@/data/model';
import { updateEntry, useDemo } from '@/data/store';
import { formatDate } from '@/data/time';
import { useEntries } from '@/data/use-entries';

export default function CircularsPage() {
  const { role } = useDemo();
  const { entries, selected, canCreate, creating, open, close, publish } = useEntries('circulars');

  return <Page key={selected?.id}>
    {selected ? <>
      <EntrySummary kind="circulars" entry={selected} />
      <CircularDetail circular={selected} />
    </> : <>
      <PageTitle feature="circulars" action={canCreate && <AddEntryButton kind="circulars" onPress={open} />} />
      <EntryList kind="circulars" entries={entries}
        detail={entry => role === 'owner' && !entry.readers.includes(role) ? 'Lectura pendiente' : formatDate(entry.created)} />
      {creating && <EntryForm kind="circulars" close={close}
        submit={entry => publish({ ...entry, readers: ['admin'] }, { text: entry.text, mobile: true })} />}
    </>}
  </Page>;
}

function CircularDetail({ circular }: { circular: Circular }) {
  const { data, role, scope, change } = useDemo();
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
  return <Card style={{ padding: 16, alignItems: 'flex-start', gap: 8 }}>
    {role === 'admin'
      ? <><T variant="title">Confirmaciones de lectura</T><T tint={color.muted}>{confirmed} de {owners.length} propietarios</T>
        {confirmed > 0 && <Badge>Lucía Martín</Badge>}</>
      : read ? <Badge>Lectura confirmada</Badge> : <Button label="Confirmar lectura" icon="check-circle" onPress={confirm} />}
  </Card>;
}
