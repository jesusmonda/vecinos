import { useState } from 'react';
import { AddEntryButton, EntryForm, EntryList, EntrySummary } from '@/components/entries';
import { Select, options } from '@/components/forms';
import { Page, PageTitle } from '@/components/page';
import { documentCategories } from '@/data/labels';
import type { CommunityDocument, Entry } from '@/data/model';
import { useEntries } from '@/data/use-entries';

export default function DocumentsPage() {
  const { entries, selected, canCreate, creating, open, close, publish } = useEntries('documents');

  return <Page key={selected?.id}>
    {selected ? <EntrySummary kind="documents" entry={selected} /> : <>
      <PageTitle feature="documents" action={canCreate && <AddEntryButton kind="documents" onPress={open} />} />
      <EntryList kind="documents" entries={entries} />
      {creating && <DocumentForm close={close} publish={publish} />}
    </>}
  </Page>;
}

function DocumentForm({ close, publish }: { close: () => void; publish: (document: CommunityDocument) => void }) {
  const [category, setCategory] = useState<CommunityDocument['category']>('rules');

  return <EntryForm kind="documents" close={close} requiredFile submit={(entry: Entry) => publish({ ...entry, category })}>
    <Select label="Categoría" value={category} onChange={setCategory} options={options(documentCategories)} />
  </EntryForm>;
}
