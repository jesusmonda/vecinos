import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { atDay, dayKey, formatDate } from '@/data/time';
import { Field } from './forms';
import { color } from './theme';
import { Button, IconButton, T } from './ui';

export function DateField({ label, value, onChange, time = false }: {
  label: string; value: string; onChange: (value: string) => void; time?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [month, setMonth] = useState(() => atDay(time ? dayKey() : value));
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState('');
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((days + offset) / 7) * 7 }, (_, index) => index - offset + 1);

  function show() {
    setMonth(atDay(time ? dayKey() : value));
    setDraft(value);
    setError('');
    setEditing(true);
  }
  function saveTime() {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(draft)) {
      setError('Introduce la hora en formato 24 h, por ejemplo 18:30.');
      return;
    }
    onChange(draft);
    setEditing(false);
  }
  return <View style={{ gap: 6 }}>
    <T variant="small">{label}</T>
    <Button label={time ? value : formatDate(value, { dateStyle: 'medium' })} icon={time ? 'clock' : 'calendar'} variant="outline" onPress={show} />
    <Modal visible={editing} transparent animationType="fade" onRequestClose={() => setEditing(false)}>
      <SafeAreaView style={styles.overlay}>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar selector" onPress={() => setEditing(false)} style={StyleSheet.absoluteFill} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.keyboard}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <View style={styles.heading}>
            <T variant="section" style={{ flex: 1 }}>{label}</T>
            <IconButton icon="x" label="Cerrar" onPress={() => setEditing(false)} />
          </View>
          {time ? <View style={styles.time}>
            <Field label="Hora (HH:MM)" value={draft} onChangeText={setDraft} maxLength={5} placeholder="18:30" />
            {!!error && <T accessibilityRole="alert" tint={color.redInk}>{error}</T>}
            <Button label="Confirmar" onPress={saveTime} />
          </View> : <View style={styles.calendar}>
            <View style={styles.month}>
              <IconButton icon="chevron-left" label="Mes anterior" onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} />
              <T variant="title" style={{ textTransform: 'capitalize' }}>{formatDate(month, { month: 'long', year: 'numeric' })}</T>
              <IconButton icon="chevron-right" label="Mes siguiente" onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} />
            </View>
            <View style={styles.grid}>
              {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((day, index) => <View key={index} style={styles.cell}><T variant="small" tint={color.subtle}>{day}</T></View>)}
              {cells.map((day, index) => {
                if (day < 1 || day > days) return <View key={index} style={styles.cell} />;
                const date = new Date(month.getFullYear(), month.getMonth(), day);
                const key = dayKey(date);
                const selected = key === value;
                return <Pressable key={key} accessibilityRole="button" accessibilityLabel={formatDate(date, { dateStyle: 'full' })}
                  accessibilityState={{ selected }} onPress={() => { onChange(key); setEditing(false); }} style={styles.cell}>
                  <View style={[styles.day, selected && { backgroundColor: color.green }]}>
                    <T tint={selected ? color.white : color.text}>{day}</T>
                  </View>
                </Pressable>;
              })}
            </View>
          </View>}
        </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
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

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.4)' },
  keyboard: { flex: 1, justifyContent: 'center' },
  dialog: { width: '100%', maxWidth: 480, alignSelf: 'center', backgroundColor: color.white, borderRadius: 16, overflow: 'hidden' },
  heading: { padding: 16, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: color.line },
  time: { padding: 16, gap: 12 },
  calendar: { padding: 16, gap: 8 },
  month: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.285%', height: 42, alignItems: 'center', justifyContent: 'center' },
  day: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
