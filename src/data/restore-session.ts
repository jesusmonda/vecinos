import {
  documentCategories, eventCategories, incidentPriorities, incidentStatuses, movementCategories,
  postCategories, receiptStatuses, tenantStatuses,
} from './labels';
import type { DemoData, Role, Scope } from './model';

export type Session = { data: DemoData; role: Role; scope: Scope };

const legacyRoutes = {
  circulares: 'circulars', avisos: 'alerts', juntas: 'meetings', encuestas: 'polls', calendario: 'calendar',
  publicaciones: 'posts', privado: 'private-chat', incidencias: 'incidents', reservas: 'reservations',
  matriculas: 'vehicles', documentos: 'documents', contactos: 'contacts', finanzas: 'finances', recibos: 'receipts',
  viviendas: 'properties', asistente: 'assistant', bandeja: 'notifications', eventos: 'events',
};

function oldLabels(labels: Record<string, string>) {
  return Object.fromEntries(Object.entries(labels).map(([key, label]) => [label, key]));
}

const aliases: Record<string, Record<string, string>> = {
  feature: legacyRoutes,
  state: oldLabels(tenantStatuses),
  status: oldLabels({ ...incidentStatuses, ...receiptStatuses }),
  priority: oldLabels(incidentPriorities),
  category: oldLabels({ ...postCategories, ...documentCategories, ...eventCategories, ...movementCategories }),
  spaceId: { tenis: 'tennis', sala: 'function-room' },
};

export function restoreSession(value: string): Session {
  return JSON.parse(value, (field, storedValue: unknown) => {
    if (field === 'data' && storedValue && typeof storedValue === 'object') {
      return Object.fromEntries(Object.entries(storedValue).map(([key, entry]) => [
        Object.hasOwn(legacyRoutes, key) ? legacyRoutes[key as keyof typeof legacyRoutes] : key, entry,
      ]));
    }
    const names = aliases[field];
    if (typeof storedValue === 'string' && names && Object.hasOwn(names, storedValue)) return names[storedValue];
    return storedValue;
  }) as Session;
}
