import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { atDay, dayKey, formatDate } from '@/data/time';
import { Button, T } from './ui';

export function DateField({ label, value, onChange, time = false }: {
  label: string; value: string; onChange: (value: string) => void; time?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const date = time ? atDay(dayKey(), value) : atDay(value);
  function select(next: Date) {
    onChange(time ? `${String(next.getHours()).padStart(2, '0')}:${String(next.getMinutes()).padStart(2, '0')}` : dayKey(next));
  }
  function show() {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: date, mode: time ? 'time' : 'date', is24Hour: true,
        onValueChange: (_, next) => select(next),
      });
    } else {
      setEditing(!editing);
    }
  }
  return <View style={{ gap: 6 }}>
    <T variant="small">{label}</T>
    <Button label={time ? value : formatDate(value, { dateStyle: 'medium' })} icon={time ? 'clock' : 'calendar'} variant="outline" onPress={show} style={{ alignSelf: 'flex-start' }} />
    {Platform.OS === 'ios' && editing && <DateTimePicker value={date} mode={time ? 'time' : 'date'}
      display="spinner" themeVariant="light" onValueChange={(_, next) => select(next)} />}
  </View>;
}

export function DateAndTime({ label = 'Día', value, onChange }: {
  label?: string; value: string; onChange: (value: string) => void;
}) {
  const date = new Date(value);
  const day = dayKey(date);
  const time = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
    <DateField label={label} value={day} onChange={next => onChange(atDay(next, time).toISOString())} />
    <DateField label="Hora" value={time} onChange={next => onChange(atDay(day, next).toISOString())} time />
  </View>;
}
