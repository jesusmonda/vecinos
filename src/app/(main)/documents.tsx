import { useState } from 'react';
import { InlineBack } from '@/components/navigation';
import { useScreenState, type ScreenState } from '@/data/use-screen-state';
import { EntryForm, EntryList, EntrySummary } from '@/components/entries';
import { Select, options } from '@/components/forms';
import { Page } from '@/components/page';
import { documentCategories } from '@/data/labels';
import type { CommunityDocument, Entry } from '@/data/model';
import { useEntries } from '@/data/use-entries';

export default function DocumentsPageScreen() {
  const { change, data, role, scope, user , properties } = useScreenState();
  const { entries, selected, creating, close, publish } = useEntries('documents', { data, scope, role, change });

  return <><InlineBack /><Page key={selected?.id}>
    {selected ? <EntrySummary houses={data.properties} kind="documents" entry={selected} /> : <>
      <EntryList kind="documents" entries={entries} />
      {creating && <DocumentForm properties={properties} scope={scope} user={user} close={close} publish={publish} />}
    </>}
  </Page></>;
}

function DocumentForm({ close, publish, scope, user , properties }: { close: () => void; publish: (document: CommunityDocument) => void; } & Pick<ScreenState, 'scope' | 'user'> & { properties: ScreenState['properties'] }) {
  const [category, setCategory] = useState<CommunityDocument['category']>('rules');

  return <EntryForm properties={properties} scope={scope} user={user} kind="documents" close={close} requiredFile submit={(entry: Entry) => publish({ ...entry, category })}>
    <Select label="Categoría" value={category} onChange={setCategory} options={options(documentCategories)} />
  </EntryForm>;
}
