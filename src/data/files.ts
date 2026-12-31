import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import type { Attachment } from './model';
import { makePdf } from './pdf';
import { id } from './time';

export async function pickAttachment(image = false): Promise<Attachment | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: image ? 'image/*' : 'application/pdf', copyToCacheDirectory: true,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (asset.size && asset.size > 8 * 1024 * 1024) throw new Error('Elige un archivo de hasta 8 MB.');
  if (image && !/^image\/(png|jpeg|webp|gif|heic|heif)$/.test(asset.mimeType ?? '') && !/\.(png|jpe?g|webp|gif|heic|heif)$/i.test(asset.name)) {
    throw new Error('Elige una imagen JPG, PNG, GIF, WebP o HEIC.');
  }
  const folder = new Directory(Paths.document, 'patio', id());
  folder.create({ intermediates: true, idempotent: true });
  const copy = new File(folder, asset.name.split(/[\\/]/).pop() || 'adjunto');
  new File(asset.uri).copy(copy);
  return { name: asset.name, uri: copy.uri, image };
}

export async function openAttachment(file: Attachment) {
  if (!(await Sharing.isAvailableAsync())) throw new Error('Este dispositivo no puede abrir el archivo.');
  const saved = file.uri
    ? new File(file.uri)
    : new File(Paths.cache, (file.name.split(/[\\/]/).pop() || 'documento.pdf'));
  if (!file.uri) {
    saved.create({ overwrite: true });
    saved.write(makePdf(file.lines ?? [file.name]));
  }
  await Sharing.shareAsync(saved.uri, file.image ? undefined : { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
}
