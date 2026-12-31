import { AddEntryButton, EntryForm, EntryList, EntrySummary } from '@/components/entries';
import { Page, PageTitle } from '@/components/page';
import { Badge } from '@/components/ui';
import { useEntries } from '@/data/use-entries';

export default function AlertsPage() {
  const { entries, selected, canCreate, creating, open, close, publish } = useEntries('alerts');

  return <Page key={selected?.id}>
    {selected ? <EntrySummary kind="alerts" entry={selected} /> : <>
      <PageTitle feature="alerts" action={canCreate && <AddEntryButton kind="alerts" onPress={open} />} />
      <EntryList kind="alerts" entries={entries} end={() => <Badge tone="red">Urgente</Badge>} />
      {creating && <EntryForm kind="alerts" close={close} submit={entry => publish(entry, { text: entry.text, mobile: true })} />}
    </>}
  </Page>;
}
