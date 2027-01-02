import { router } from 'expo-router';
import { useState, type PropsWithChildren, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { menu } from '@/data/catalog';
import { administrationName, houseAuthor, unitLabel } from '@/data/access';
import { config } from '@/data/entries';
import type { Attachment, Collection, CommunityDocument, Entry, Post, Property } from '@/data/model';
import { documentCategories } from '@/data/labels';
import type { ScreenState } from '@/data/use-screen-state';
import { relativeTime, id, now, dateTime } from '@/data/time';
import { Attachments, ErrorText, Field, FileField, Select, Sheet } from './forms';
import { color } from './theme';
import { Button, Card, Empty, Icon, Row, T, tones as palette, type Tone } from './ui';

type Kind = Exclude<Collection, 'events'>;
const tones: Partial<Record<Kind, Tone>> = { alerts: 'red', circulars: 'green', posts: 'blue', polls: 'purple', meetings: 'purple', incidents: 'amber', documents: 'blue' };
const detailIcons: Partial<Record<Kind, string>> = {
  alerts: 'clock', circulars: 'clock', meetings: 'calendar', polls: 'clock',
  incidents: 'map-pin', documents: 'folder', posts: 'user',
};

function entryIcon(kind: Kind, entry: Entry) {
  if (kind === 'documents') {
    const category = (entry as CommunityDocument).category;
    return category === 'rules' ? 'book-open' : category === 'bylaws' ? 'file-text' : 'folder';
  }
  if (kind === 'posts') {
    const category = (entry as Post).category;
    return category === 'event' ? 'calendar' : category === 'lost-and-found' ? 'search' : 'message-square';
  }
  return menu[kind].icon;
}

function entryDetail(kind: Kind, entry: Entry) {
  return kind === 'documents'
    ? `${documentCategories[(entry as CommunityDocument).category]} · ${relativeTime(entry.created)}`
    : relativeTime(entry.created);
}

export function EntryList<TEntry extends Entry>({ kind, entries, detail, end }: {
  kind: Kind; entries: TEntry[]; detail?: (entry: TEntry) => string; end?: (entry: TEntry) => ReactNode;
}) {
  if (!entries.length) return <Empty icon={menu[kind].icon} title={config[kind].empty} />;
  return <Card>
    {entries.map(entry =>
      <Row key={entry.id} icon={entryIcon(kind, entry)} tone={tones[kind]} title={entry.title}
        preview={entry.text} detailIcon={detailIcons[kind]}
        detail={detail?.(entry) ?? entryDetail(kind, entry)} end={end?.(entry)}
        onPress={() => router.push({ pathname: `/${kind}`, params: { target: entry.id } })} />
    )}
  </Card>;
}

export function DetailFact({ icon, label, value }: { icon: string; label: string; value: string }) {
  return <View style={summaryStyles.fact}>
    <Icon name={icon} tint={color.green} size={20} />
    <View style={summaryStyles.factText}>
      <T variant="small" tint={color.muted}>{label}</T>
      <T variant="title">{value}</T>
    </View>
  </View>;
}

export function EntrySummary({ kind, entry, houses, meta }: { kind: Kind; entry: Entry; houses: Property[]; meta?: ReactNode }) {
  const [backgroundColor, tint] = palette[tones[kind] ?? 'green'];
  const author = houseAuthor(entry.author, houses);
  return <View style={summaryStyles.container}>
    <View style={[summaryStyles.header, { backgroundColor }]}>
      <View style={summaryStyles.headerMeta}>
        <Icon name={entryIcon(kind, entry)} tint={tint} size={24} />
        <T variant="small" tint={tint}
          accessibilityLabel={author === administrationName ? dateTime(entry.created) : `${author}, ${dateTime(entry.created)}`}>
          {author !== administrationName && `${author} · `}{relativeTime(entry.created)}
        </T>
      </View>
      <T variant="heading" accessibilityRole="header">{entry.title}</T>
    </View>
    {meta}
    <T style={summaryStyles.body} selectable>{entry.text}</T>
    <Attachments files={entry.files} />
  </View>;
}

const summaryStyles = StyleSheet.create({
  container: { gap: 16 },
  header: { gap: 10, padding: 18, borderRadius: 18 },
  headerMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  factText: { gap: 3, flexShrink: 1 },
  body: { fontSize: 16, lineHeight: 26 },
});

export function EntryForm({ user, scope, properties, kind, close, submit, children, attachment = 'pdf', requiredFile }: PropsWithChildren<{
  properties: ScreenState['properties']; user: ScreenState['user']; scope: ScreenState['scope']; kind: Collection; close: () => void; submit: (entry: Entry) => string | void;
  attachment?: 'pdf' | 'image' | 'none'; requiredFile?: boolean;
}>) {
  const [propertyId, setPropertyId] = useState(properties[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [files, setFiles] = useState<Attachment[]>([]);
  const [error, setError] = useState('');

  function save() {
    if (!title.trim() || !text.trim()) { setError('Escribe un título y una descripción.'); return; }
    if (requiredFile && !files.length) { setError('Adjunta el PDF del documento.'); return; }
    const house = properties.find(property => property.id === propertyId);
    if (user.name !== administrationName && !house) { setError('Selecciona una vivienda.'); return; }
    setError(submit({ id: id(), scope, author: user.name === administrationName ? administrationName : unitLabel(house!.label), created: now(), title: title.trim(), text: text.trim(), files }) ?? '');
  }

  return <Sheet title={config[kind].create} close={close}>
    {user.name !== administrationName && properties.length > 1 && <Select label="Vivienda" value={propertyId}
      onChange={setPropertyId} options={properties.map(property => ({ value: property.id, label: unitLabel(property.label) }))} />}
    <Field label="Título" value={title} onChangeText={setTitle} maxLength={120} />
    <Field label="Descripción" value={text} onChangeText={setText} multiline maxLength={2400} />
    {children}
    {attachment !== 'none' && <FileField files={files} onChange={setFiles}
      image={attachment === 'image'} label={attachment === 'image' ? 'Adjuntar imagen' : 'Adjuntar PDF'} />}
    {!!error && <ErrorText message={error} />}
    <Button label={kind === 'documents' ? 'Guardar documento' : kind === 'incidents' ? 'Registrar incidencia' : 'Publicar'}
      icon={kind === 'documents' ? 'upload' : 'check'} onPress={save} />
  </Sheet>;
}
