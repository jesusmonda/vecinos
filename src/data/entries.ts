import type { Collection, Collections, DemoData, Notice } from '@/data/model';

export const config: Record<Collection, { singular: string; create: string; empty: string }> = {
  circulars: { singular: 'Circular', create: 'Nueva circular', empty: 'Aún no hay circulares' },
  alerts: { singular: 'Aviso urgente', create: 'Nuevo aviso urgente', empty: 'Aún no hay avisos urgentes' },
  meetings: { singular: 'Junta', create: 'Nueva convocatoria', empty: 'Aún no hay juntas' },
  polls: { singular: 'Encuesta', create: 'Nueva encuesta', empty: 'Aún no hay encuestas' },
  posts: { singular: 'Publicación', create: 'Nueva publicación', empty: 'Aún no hay publicaciones' },
  incidents: { singular: 'Incidencia', create: 'Nueva incidencia', empty: 'Aún no hay incidencias' },
  documents: { singular: 'Documento', create: 'Subir documento', empty: 'Aún no hay documentos' },
  events: { singular: 'Evento', create: 'Añadir evento', empty: 'Aún no hay eventos' },
};

export function prependNotice(data: DemoData, notice: Notice): DemoData {
  return { ...data, notices: [notice, ...data.notices] };
}

export function updateEntry<K extends Collection>(
  data: DemoData, collection: K, id: string, patch: (entry: Collections[K][number]) => Collections[K][number],
): DemoData {
  const entries = data[collection] as Collections[K][number][];
  return { ...data, [collection]: entries.map(entry => entry.id === id ? patch(entry) : entry) };
}

export function appendEntry<K extends Collection>(data: DemoData, collection: K, entry: Collections[K][number]): DemoData {
  return { ...data, [collection]: [entry, ...data[collection]] };
}
