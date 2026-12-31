import { useState } from 'react';
import { DateAndTime } from '@/components/date-field';
import { Discussion } from '@/components/discussion';
import { AddEntryButton, EntryForm, EntryList, EntrySummary } from '@/components/entries';
import { Select, options } from '@/components/forms';
import { Page, PageTitle } from '@/components/page';
import { color } from '@/components/theme';
import { Card, T } from '@/components/ui';
import { postCategories } from '@/data/labels';
import type { Post } from '@/data/model';
import { atDay, dateTime, offsetDay } from '@/data/time';
import { useEntries } from '@/data/use-entries';

export default function PostsPage() {
  const { entries, selected, creating, open, close, publish } = useEntries('posts');

  return <Page key={selected?.id}>
    {selected ? <>
      <EntrySummary kind="posts" entry={selected} />
      {selected.date && <Card style={{ padding: 13 }}><T tint={color.muted}>Evento · {dateTime(selected.date)}</T></Card>}
      <Discussion key={selected.id} collection='posts' entryId={selected.id} comments={selected.comments} />
    </> : <>
      <PageTitle feature="posts" action={<AddEntryButton kind="posts" onPress={open} />} />
      <EntryList kind="posts" entries={entries} detail={entry => `${entry.author} · ${postCategories[entry.category]}`} />
      {creating && <PostForm close={close} publish={publish} />}
    </>}
  </Page>;
}

function PostForm({ close, publish }: { close: () => void; publish: (post: Post) => void }) {
  const [category, setCategory] = useState<Post['category']>('general');
  const [date, setDate] = useState(() => atDay(offsetDay(1), '18:00').toISOString());

  return <EntryForm kind="posts" close={close}
    submit={entry => publish({ ...entry, category, date: category === 'event' ? date : undefined, comments: [] })}>
    <Select label="Categoría" value={category} onChange={setCategory} options={options(postCategories)} />
    {category === 'event' && <DateAndTime value={date} onChange={setDate} />}
  </EntryForm>;
}
