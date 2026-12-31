import { router } from 'expo-router';
import { Fragment, useState, type PropsWithChildren, type ReactNode } from 'react';
import { View } from 'react-native';
import { menu } from '@/data/catalog';
import { config } from '@/data/entries';
import type { Attachment, Collection, Entry } from '@/data/model';
import { useDemo } from '@/data/store';
import { formatDate, id, now } from '@/data/time';
import { Attachments, ErrorText, Field, FileField, Sheet } from './forms';
import { go } from './navigation';
import { PageTitle } from './page';
import { Button, Card, Empty, IconTile, Row, Rule, T, type Tone } from './ui';

type Kind = Exclude<Collection, 'events'>;
const tones: Partial<Record<Kind, Tone>> = { alerts: 'red', polls: 'purple', meetings: 'purple', incidents: 'amber', documents: 'blue' };

export function AddEntryButton({ kind, onPress }: { kind: Collection; onPress: () => void }) {
  return <Button label={config[kind].create} icon="plus" onPress={onPress} />;
}

export function EntryList<TEntry extends Entry>({ kind, entries, detail, end }: {
  kind: Kind; entries: TEntry[]; detail?: (entry: TEntry) => string; end?: (entry: TEntry) => ReactNode;
}) {
  if (!entries.length) return <Empty icon={menu[kind].icon} title={config[kind].empty} />;
  return <Card>
    {entries.map((entry, index) => <Fragment key={entry.id}>
      {index > 0 && <Rule />}
      <Row icon={menu[kind].icon} tone={tones[kind]} title={entry.title}
        detail={detail?.(entry) ?? formatDate(entry.created)} end={end?.(entry)} onPress={() => go(kind, entry.id)} />
    </Fragment>)}
  </Card>;
}

export function EntrySummary({ kind, entry }: { kind: Kind; entry: Entry }) {
  return <>
    <Button label={menu[kind].title} icon="arrow-left" variant="outline"
      onPress={() => router.setParams({ target: '' })} style={{ alignSelf: 'flex-start' }} />
    <PageTitle title={entry.title} detail={`${entry.author} · ${formatDate(entry.created)}`} />
    <Card style={{ padding: 17, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
        <IconTile icon={menu[kind].icon} tone={tones[kind]} />
        <T variant="title">{config[kind].singular}</T>
      </View>
      <T>{entry.text}</T>
      <Attachments files={entry.files} />
    </Card>
  </>;
}

export function EntryForm({ kind, close, submit, children, attachment = 'pdf', requiredFile }: PropsWithChildren<{
  kind: Collection; close: () => void; submit: (entry: Entry) => string | void;
  attachment?: 'pdf' | 'image' | 'none'; requiredFile?: boolean;
}>) {
  const { user, scope } = useDemo();
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [files, setFiles] = useState<Attachment[]>([]);
  const [error, setError] = useState('');

  function save() {
    if (!title.trim() || !text.trim()) { setError('Escribe un título y una descripción.'); return; }
    if (requiredFile && !files.length) { setError('Adjunta el PDF del documento.'); return; }
    setError(submit({ id: id(), scope, author: user.name, created: now(), title: title.trim(), text: text.trim(), files }) ?? '');
  }

  return <Sheet title={config[kind].create} close={close}>
    <Field label="Título" value={title} onChangeText={setTitle} maxLength={120} />
    <Field label="Descripción" value={text} onChangeText={setText} multiline maxLength={2400} />
    {children}
    {attachment !== 'none' && <FileField files={files} onChange={setFiles}
      image={attachment === 'image'} label={attachment === 'image' ? 'Adjuntar imagen' : 'Adjuntar PDF'} />}
    <ErrorText message={error} />
    <Button label={kind === 'documents' ? 'Guardar documento' : kind === 'incidents' ? 'Registrar incidencia' : 'Publicar'}
      icon={kind === 'documents' ? 'upload' : 'check'} onPress={save} />
  </Sheet>;
}
