import { useState, type PropsWithChildren } from 'react';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { pickAttachment, openAttachment } from '@/data/files';
import type { Attachment } from '@/data/model';
import { useDemo } from '@/data/demo-context';
import { color, font } from './theme';
import { Button, Icon, IconButton, IconTile, Row, T } from './ui';

export function Field({ label, style, multiline, ...input }: TextInputProps & { label: string }) {
  return <View style={{ gap: 6 }}>
    <T variant="small">{label}</T>
    <TextInput {...input} multiline={multiline} accessibilityLabel={label} placeholderTextColor={color.subtle}
      style={[styles.field, multiline && styles.multiline, style]} />
  </View>;
}

export function Select<TValue extends string>({ label, value, options, onChange }: {
  label: string; value: TValue; options: { value: TValue; label: string }[]; onChange: (value: TValue) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find(option => option.value === value);
  return <View style={{ gap: 6 }}>
    <T variant="small">{label}</T>
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityValue={{ text: selected?.label ?? 'Seleccionar' }}
      onPress={() => setOpen(true)} style={styles.select}>
      <T style={{ flex: 1 }} numberOfLines={1} tint={selected ? color.text : color.subtle}>{selected?.label ?? 'Seleccionar'}</T>
      <Icon name="chevron-down" size={18} tint={color.muted} />
    </Pressable>
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <SafeAreaView style={styles.selectOverlay}>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar opciones" onPress={() => setOpen(false)} style={StyleSheet.absoluteFill} />
        <View style={styles.selectDialog} accessibilityViewIsModal>
          <View style={styles.selectHeading}>
            <T variant="section" style={{ flex: 1 }}>{label}</T>
            <IconButton icon="x" label="Cerrar" onPress={() => setOpen(false)} />
          </View>
          <ScrollView bounces={false} alwaysBounceVertical={false} keyboardShouldPersistTaps="handled">
            {options.map(option => <Pressable key={option.value} accessibilityRole="radio" accessibilityState={{ checked: option.value === value }}
              onPress={() => { onChange(option.value); setOpen(false); }} style={styles.option}>
              <T style={{ flex: 1 }}>{option.label}</T>
              {option.value === value && <Icon name="check" size={18} tint={color.green} />}
            </Pressable>)}
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  </View>;
}

export function options<T extends string>(labels: Record<T, string>) {
  return (Object.keys(labels) as T[]).map(value => ({ value, label: labels[value] }));
}

export function Sheet({ title, close, children }: PropsWithChildren<{ title: string; close: () => void }>) {
  const { bottom } = useSafeAreaInsets();
  return <Modal visible transparent animationType="slide" onRequestClose={close}>
    <SafeAreaView style={styles.overlay} edges={['top']}>
      <Pressable accessibilityRole="button" accessibilityLabel="Cerrar diálogo" onPress={close} style={StyleSheet.absoluteFill} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheet}>
        <View style={styles.sheetHeading}>
          <T variant="section" accessibilityRole="header" style={{ flex: 1 }}>{title}</T>
          <IconButton icon="x" label="Cerrar" onPress={close} />
        </View>
        <ScrollView bounces={false} alwaysBounceVertical={false} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.sheetContent, { paddingBottom: 19 + bottom }]}>{children}</ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  </Modal>;
}

export function Attachments({ files }: { files?: Attachment[] }) {
  const { toast } = useDemo();
  if (!files?.length) return null;
  return <View style={styles.fileList}>
    {files.map((file, index) => <Pressable key={`${file.name}-${index}`} accessibilityRole="button"
      accessibilityLabel={`Abrir ${file.name}`}
      onPress={() => void openAttachment(file).catch(() => toast('No se pudo abrir el archivo.'))}
      style={({ pressed }) => [styles.fileRow, pressed && { opacity: 0.65 }]}>
      {file.image ? <IconTile icon="image" tone="blue" size={40} /> : <View style={styles.pdfIcon}>
        <MaterialCommunityIcons name="file-pdf-box" size={24} color={color.redInk} accessible={false} />
      </View>}
      <View style={styles.fileText}>
        <T variant="title" numberOfLines={2}>{file.name}</T>
        <T variant="small" tint={color.muted}>{file.image ? 'Imagen adjunta' : 'Documento PDF'}</T>
      </View>
      <Icon name="chevron-right" size={17} tint={color.subtle} />
    </Pressable>)}
  </View>;
}

export function FileField({ label = 'Adjuntar PDF', files, onChange, image }: {
  label?: string; files: Attachment[]; onChange: (value: Attachment[]) => void; image?: boolean;
}) {
  const { toast } = useDemo();
  const [picking, setPicking] = useState(false);
  async function pick() {
    setPicking(true);
    try {
      const file = await pickAttachment(image);
      if (file) onChange([...files, file]);
    } catch (error) {
      toast(error instanceof Error ? error.message : 'No se pudo adjuntar el archivo.');
    } finally {
      setPicking(false);
    }
  }
  return <View style={{ gap: 7 }}>
    {files.map((file, index) => <View key={`${file.name}-${index}`} style={styles.attachment}>
      <Row icon={file.image ? 'image' : 'file-text'} title={file.name}
        end={<IconButton icon="x" label={`Quitar ${file.name}`} onPress={() => onChange(files.filter((_, n) => n !== index))} />} />
    </View>)}
    <Button label={label} icon="paperclip" variant="outline" disabled={picking} onPress={() => void pick()} style={{ alignSelf: 'flex-start' }} />
  </View>;
}

export function ErrorText({ message }: { message: string }) {
  return message ? <T accessibilityRole="alert" variant="small" tint={color.redInk}>{message}</T> : null;
}

const styles = StyleSheet.create({
  field: { minHeight: 48, borderWidth: 1, borderColor: color.line, backgroundColor: color.white, borderRadius: 10, paddingHorizontal: 13, paddingVertical: 10, fontFamily: font.medium, color: color.text, fontSize: 14 },
  multiline: { minHeight: 100, textAlignVertical: 'top' },
  select: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 13, borderRadius: 10, borderWidth: 1, borderColor: color.line, backgroundColor: color.white },
  selectOverlay: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.4)' },
  selectDialog: { maxHeight: '75%', width: '100%', maxWidth: 480, alignSelf: 'center', borderRadius: 16, backgroundColor: color.white, overflow: 'hidden' },
  selectHeading: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: color.line },
  option: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { maxHeight: '92%', backgroundColor: color.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, overflow: 'hidden' },
  sheetHeading: { paddingHorizontal: 19, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: color.line },
  sheetContent: { padding: 19, gap: 15 },
  attachment: { borderRadius: 11, overflow: 'hidden', borderWidth: 1, borderColor: color.line },
  fileList: { gap: 4 },
  fileRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10,
    borderWidth: StyleSheet.hairlineWidth, borderColor: color.line, borderRadius: 13 },
  pdfIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: color.red },
  fileText: { flex: 1, gap: 2 },
});
