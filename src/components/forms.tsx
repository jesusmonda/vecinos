import { useState, type PropsWithChildren } from 'react';
import { Host as NativeHost, Picker } from '@expo/ui';
import {
  KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View,
  useWindowDimensions, type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { pickAttachment, openAttachment } from '@/data/files';
import type { Attachment } from '@/data/model';
import { useDemo } from '@/data/store';
import { color, font } from './theme';
import { Button, IconButton, Row, T } from './ui';

export function Field({ label, style, multiline, ...input }: TextInputProps & { label: string }) {
  return <View style={{ gap: 6 }}>
    <T variant="small">{label}</T>
    <TextInput
      {...input} multiline={multiline} accessibilityLabel={label} placeholderTextColor={color.subtle}
      style={[styles.field, multiline && { minHeight: 91, textAlignVertical: 'top', paddingTop: 11 }, style]}
    />
  </View>;
}

export function Select<TValue extends string>({ label, value, options, onChange }: {
  label: string; value: TValue; options: { value: TValue; label: string }[]; onChange: (value: TValue) => void;
}) {
  return <View style={{ gap: 8 }}>
    <T variant="small">{label}</T>
    <NativeHost seedColor={color.green} style={{ width: '100%', height: 48 }}>
      <Picker selectedValue={value} onValueChange={onChange} accessibilityLabel={label}>
        {options.map(option => <Picker.Item key={option.value} value={option.value} label={option.label} />)}
      </Picker>
    </NativeHost>
  </View>;
}

export function options<T extends string>(labels: Record<T, string>) {
  return (Object.keys(labels) as T[]).map(value => ({ value, label: labels[value] }));
}

export function Sheet({ title, close, children }: PropsWithChildren<{ title: string; close: () => void }>) {
  const { width } = useWindowDimensions();
  const wide = width >= 700;
  if (Platform.OS === 'ios') return <Modal visible animationType="slide" presentationStyle="pageSheet" allowSwipeDismissal onRequestClose={close}>
    <SafeAreaView style={styles.nativeSheet} edges={['top', 'bottom']}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <View style={styles.sheetHeading}>
          <T variant="section" accessibilityRole="header" style={{ flex: 1 }}>{title}</T>
          <IconButton icon="x" label="Cerrar" onPress={close} />
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.sheetContent}>{children}</ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  </Modal>;
  return <Modal visible animationType={wide ? 'fade' : 'slide'} transparent onRequestClose={close}>
    <SafeAreaView style={[styles.overlay, wide && styles.center]}>
      <Pressable accessibilityLabel="Cerrar diálogo" onPress={close} style={StyleSheet.absoluteFill} />
      <KeyboardAvoidingView style={[styles.sheet, wide && styles.sheetWide]}>
        <View style={styles.sheetHeading}>
          <T variant="section" accessibilityRole="header" style={{ flex: 1 }}>{title}</T>
          <IconButton icon="x" label="Cerrar" onPress={close} />
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.sheetContent}>{children}</ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  </Modal>;
}

export function Attachments({ files }: { files?: Attachment[] }) {
  const { toast } = useDemo();
  if (!files?.length) return null;
  return <View style={{ gap: 6 }}>
    {files.map((file, index) => <View key={`${file.name}-${index}`} style={styles.attachment}>
      <Row icon={file.image ? 'image' : 'file-text'} title={file.name}
        detail={file.image ? 'Imagen adjunta' : 'Documento PDF'}
        onPress={() => void openAttachment(file).catch(() => toast('No se pudo abrir el archivo.'))} />
    </View>)}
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
  field: { minHeight: 45, borderWidth: 1, borderColor: color.line, backgroundColor: color.white, borderRadius: 10, paddingHorizontal: 13, fontFamily: font.medium, color: color.text, fontSize: 14 },
  nativeSheet: { flex: 1, backgroundColor: color.background },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(23,39,30,0.44)' },
  center: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  sheet: { maxHeight: '93%', borderTopLeftRadius: 22, borderTopRightRadius: 22, backgroundColor: color.white },
  sheetWide: { width: 580, maxHeight: '90%', borderRadius: 20 },
  sheetHeading: { paddingHorizontal: 19, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderColor: color.line },
  sheetContent: { padding: 19, gap: 15 },
  attachment: { borderRadius: 11, overflow: 'hidden', borderWidth: 1, borderColor: color.line },
});
