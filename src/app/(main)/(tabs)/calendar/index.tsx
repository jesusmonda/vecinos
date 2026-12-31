import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { DateAndTime } from '@/components/date-field';
import { AddEntryButton, EntryForm } from '@/components/entries';
import { Select, options } from '@/components/forms';
import { go } from '@/components/navigation';
import { Page, PageTitle } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Card, Empty, IconButton, Row, Section, T } from '@/components/ui';
import { calendarItems } from '@/data/calendar';
import { menu } from '@/data/catalog';
import { calendarCategories, eventCategories } from '@/data/labels';
import type { CalendarEntry, EventKind } from '@/data/model';
import { useDemo } from '@/data/store';
import { atDay, dayKey, formatDate, offsetDay } from '@/data/time';
import { useEntries } from '@/data/use-entries';

function MonthGrid({ month, days, selected, select, move }: {
  month: Date; days: Set<string>; selected: string; select: (day: string) => void; move: (offset: number) => void;
}) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const before = (first.getDay() + 6) % 7;
  const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((total + before) / 7) * 7 }, (_, index) => index - before + 1);
  return <Card style={{ padding: 13, gap: 10 }}>
    <View style={styles.month}>
      <IconButton label="Mes anterior" icon="chevron-left" onPress={() => move(-1)} />
      <T variant="section" style={{ textTransform: 'capitalize' }}>{formatDate(month, { month: 'long', year: 'numeric' })}</T>
      <IconButton label="Mes siguiente" icon="chevron-right" onPress={() => move(1)} />
    </View>
    <View style={styles.grid}>
      {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(name => <View key={name} style={styles.cell}>
        <T variant="label" tint={color.subtle}>{name}</T>
      </View>)}
      {cells.map(day => {
        if (day < 1 || day > total) return <View style={styles.cell} key={day} />;
        const key = dayKey(new Date(month.getFullYear(), month.getMonth(), day));
        const active = selected === key;
        return <Pressable key={day} accessibilityRole="button" accessibilityLabel={formatDate(key)} accessibilityState={{ selected: active }}
          onPress={() => select(key)} style={styles.cell}>
          <View style={[styles.date, active && { backgroundColor: color.green }, key === dayKey() && !active && { backgroundColor: color.mint }]}>
            <T variant="title" tint={active ? color.white : color.text}>{day}</T>
            {days.has(key) && <View style={[styles.dot, active && { backgroundColor: color.white }]} />}
          </View>
        </Pressable>;
      })}
    </View>
  </Card>;
}

export default function CalendarPage() {
  const { target } = useLocalSearchParams<{ target?: string }>();
  return <CalendarContent key={target} target={target} />;
}

function CalendarContent({ target }: { target?: string }) {
  const { scope, data, role } = useDemo();
  const items = calendarItems(data, scope, role);
  const targetItem = items.find(item => item.id === target);
  const [selected, setSelected] = useState(() => targetItem ? dayKey(new Date(targetItem.date)) : dayKey());
  const [month, setMonth] = useState(() => atDay(selected));
  const { canCreate, creating, open, close, publish } = useEntries('events');
  const selectedItems = items.filter(item => dayKey(new Date(item.date)) === selected);
  const upcoming = items.filter(item => new Date(item.date).getTime() >= Date.now()).slice(0, 7);
  const days = new Set(items.map(item => dayKey(new Date(item.date))));
  function move(offset: number) {
    const next = new Date(month.getFullYear(), month.getMonth() + offset, 1);
    setMonth(next);
    setSelected(dayKey(next));
  }
  return <Page>
    <PageTitle feature="calendar" action={canCreate && <AddEntryButton kind="events" onPress={open} />} />
    <MonthGrid month={month} selected={selected} days={days} select={setSelected} move={move} />
    <Section title={formatDate(selected, { weekday: 'long', day: 'numeric', month: 'long' })}>
      {!selectedItems.length ? <Empty title="Sin eventos para este día" icon="calendar" /> : <Card>
        {selectedItems.map(item => <Row key={item.id} icon={menu[item.feature].icon} title={item.title}
          detail={`${formatDate(item.date, { hour: '2-digit', minute: '2-digit' })}${item.text ? ` · ${item.text}` : ''}`}
          end={<Badge tone="blue">{calendarCategories[item.category]}</Badge>}
          onPress={item.feature === 'calendar' ? undefined : () => go(item.feature, item.id)} />)}
      </Card>}
    </Section>
    {!!upcoming.length && <Section title="Próximos eventos">
      <Card>{upcoming.map(item => <Row key={item.id} icon={menu[item.feature].icon} title={item.title}
        detail={`${formatDate(item.date)} · ${calendarCategories[item.category]}`}
        onPress={() => {
          const date = new Date(item.date);
          setMonth(date);
          setSelected(dayKey(date));
        }} />)}</Card>
    </Section>}
    {creating && <EventForm close={close} publish={publish} />}
  </Page>;
}

function EventForm({ close, publish }: { close: () => void; publish: (event: CalendarEntry) => void }) {
  const [category, setCategory] = useState<EventKind>('maintenance');
  const [date, setDate] = useState(() => atDay(offsetDay(1), '18:00').toISOString());

  return <EntryForm kind="events" close={close} attachment="none" submit={entry => publish({ ...entry, category, date })}>
    <Select label="Tipo de evento" value={category} onChange={setCategory} options={options(eventCategories)} />
    <DateAndTime value={date} onChange={setDate} />
  </EntryForm>;
}

const styles = StyleSheet.create({
  month: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.285%', minHeight: 40, alignItems: 'center', justifyContent: 'center' },
  date: { width: 37, height: 37, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', bottom: 3, width: 4, height: 4, borderRadius: 2, backgroundColor: color.green },
});
