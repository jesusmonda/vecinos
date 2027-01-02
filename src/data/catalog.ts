import type { Feature, Space } from './model';

export const menu = {
  circulars: { title: 'Circulares', icon: 'file-text', detail: 'Comunicaciones oficiales y confirmaciones de lectura.' },
  alerts: { title: 'Avisos urgentes', icon: 'alert-triangle', detail: 'Información que requiere atención inmediata.' },
  meetings: { title: 'Juntas', icon: 'users', detail: 'Convocatorias, asistentes, documentación y actas.' },
  polls: { title: 'Encuestas', icon: 'bar-chart-2', detail: 'Votaciones de la comunidad y resultados históricos.' },
  calendar: { title: 'Calendario', icon: 'calendar', detail: 'Juntas, mantenimiento, eventos y reservas de tu comunidad.' },
  posts: { title: 'Publicaciones', icon: 'layout', detail: 'El tablón de la comunidad para planes, noticias y objetos perdidos.' },
  chats: { title: 'Chat', icon: 'message-circle', detail: 'Conversaciones con tus vecinos.' },
  'private-chat': { title: 'Chat privado', icon: 'lock', detail: 'Conversaciones por vivienda con administración.' },
  incidents: { title: 'Incidencias', icon: 'tool', detail: 'Comunica una avería y sigue su evolución.' },
  reservations: { title: 'Reservas', icon: 'clock', detail: 'Reserva por horas las instalaciones de la urbanización.' },
  vehicles: { title: 'Matrículas', icon: 'truck', detail: 'Busca una matrícula y gestiona los vehículos que has registrado.' },
  documents: { title: 'Documentos', icon: 'folder', detail: 'Normas, estatutos y documentación compartida.' },
  contacts: { title: 'Contactos', icon: 'phone', detail: 'Presidencia, administración y servicios de la comunidad.' },
  finances: { title: 'Finanzas', icon: 'pie-chart', detail: 'Consulta el saldo, los ingresos y los gastos de la comunidad.' },
  receipts: { title: 'Recibos', icon: 'credit-card', detail: 'Cuotas, cargos e histórico por propiedad.' },
  properties: { title: 'Viviendas', icon: 'grid', detail: 'Propiedades, titulares e invitaciones de inquilinos.' },
  subscription: { title: 'Suscripción', icon: 'credit-card', detail: 'Gestiona la suscripción de la comunidad.' },
  assistant: { title: 'Asistente', icon: 'zap', detail: 'Consulta la información disponible en tu comunidad.' },
  notifications: { title: 'Notificaciones', icon: 'bell', detail: 'Avisos y comunicaciones de la comunidad.' },
};

export const scopeFeatures = {
  global: ['reservations'],
  block: ['meetings', 'polls', 'receipts', 'properties'],
} satisfies Record<'global' | 'block', Feature[]>;

export const menuGroups: { name: string; keys: Feature[] }[] = [
  { name: 'COMUNIDAD', keys: ['circulars', 'calendar', 'incidents', 'reservations', 'meetings', 'polls'] },
  { name: 'CONVIVENCIA', keys: ['posts', 'chats', 'vehicles', 'private-chat'] },
  { name: 'GESTIÓN', keys: ['documents', 'contacts', 'finances', 'receipts', 'properties', 'subscription'] },
];

export const spaces: Space[] = [
  { id: 'padel', name: 'Pista de pádel', icon: 'target', detail: 'Pista exterior · 1 hora' },
  { id: 'tennis', name: 'Pista de tenis', icon: 'activity', detail: 'Pista exterior · 1 hora' },
  { id: 'gym', name: 'Gimnasio', icon: 'heart', detail: 'Acceso individual · 1 hora' },
  { id: 'function-room', name: 'Sala privada', icon: 'coffee', detail: 'Sala polivalente · 1 hora' },
];

export const openingHours = Array.from({ length: 15 }, (_, index) => `${String(index + 7).padStart(2, '0')}:00`);
