import { houseAuthor } from './access';
import { inScope, canAccess, visibleNotices, visibleProperties, visibleThreads } from './access';
import { calendarItems } from './calendar';
import { menu, spaces } from './catalog';
import { incidentStatuses, receiptStatuses } from './labels';
import { finances } from './finance';
import type { DemoData, Entry, Feature, Role, Scope } from './model';
import { atDay, dateTime, formatMoney, isClosed } from './time';

type Reference = { feature: Feature; id?: string; title: string };
type Answer = { text: string; links: Reference[] };

const groups: { feature: Feature; tokens: string[] }[] = [
  { feature: 'meetings', tokens: ['junta', 'acta', 'convocatoria', 'orden del dia', 'asistencia'] },
  { feature: 'polls', tokens: ['encuesta', 'voto', 'votacion', 'resultados'] },
  { feature: 'reservations', tokens: ['reserva', 'pista', 'padel', 'tenis', 'gimnasio', 'gym', 'sala privada'] },
  { feature: 'receipts', tokens: ['recibo', 'cuota pendiente', 'cargo mensual', 'justificante', 'cobrado'] },
  { feature: 'finances', tokens: ['saldo', 'gastos', 'ingresos', 'cuentas', 'finanzas', 'dinero', 'presupuesto'] },
  { feature: 'contacts', tokens: ['presidente', 'presidenta', 'limpieza', 'limpiadora', 'telefono', 'administrador', 'conserjeria'] },
  { feature: 'incidents', tokens: ['incidencia', 'averia', 'fuga', 'tuberia'] },
  { feature: 'circulars', tokens: ['circular', 'horario'] },
  { feature: 'alerts', tokens: ['aviso', 'urgente', 'agua', 'corte'] },
  { feature: 'calendar', tokens: ['calendario', 'agenda', 'mantenimiento', 'contrato'] },
  { feature: 'posts', tokens: ['comida', 'objeto', 'llaves', 'publicacion', 'tablon'] },
  { feature: 'documents', tokens: ['documento', 'normas', 'estatutos', 'pdf'] },
  { feature: 'vehicles', tokens: ['matricula', 'coche', 'garaje'] },
  { feature: 'private-chat', tokens: ['privado', 'certificado'] },
  { feature: 'chats', tokens: ['chat', 'conversacion', 'mensaje'] },
  { feature: 'properties', tokens: ['propiedad', 'vivienda', 'inquilino'] },
  { feature: 'notifications', tokens: ['notificacion', 'notificaciones'] },
];

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function answerList(feature: Feature, items: { id?: string; title: string; text?: string }[], empty?: string): Answer {
  if (!items.length) return { text: empty ?? `No hay información registrada en «${menu[feature].title}» para esta comunidad.`, links: [{ feature, title: menu[feature].title }] };
  return {
    text: items.map(item => item.text ? `${item.title}. ${item.text}` : item.title).join('\n\n'),
    links: items.map(item => ({ feature, id: item.id, title: item.title })),
  };
}

export function answerQuestion(question: string, data: DemoData, scope: Scope, role: Role): Answer {
  const query = normalize(question);
  const target = groups
    .map(group => ({ feature: group.feature, score: group.tokens.filter(token => query.includes(token)).reduce((sum, token) => sum + token.length, 0) }))
    .sort((a, b) => b.score - a.score)[0];
  const properties = visibleProperties(data, role, scope);
  if (!target.score) return {
    text: '¿Sobre qué quieres consultar? Prueba con un horario, una incidencia, una junta, un contacto o el saldo de la comunidad.',
    links: [{ feature: 'calendar', title: 'Ver agenda' }, { feature: 'contacts', title: 'Ver contactos' }],
  };
  const { feature } = target;
  if (!canAccess(feature, scope)) return {
    text: `«${menu[feature].title}» no está disponible en ${data.communities[scope].name}. Puedes cambiar de comunidad desde el selector.`, links: [],
  };
  switch (feature) {
    case 'meetings': {
      const meetings = inScope(data.meetings, scope);
      if (query.includes('acta')) return answerList(feature, meetings.filter(item => item.finalized).slice(0, 2).map(item => ({ ...item, text: item.conclusions })));
      return answerList(feature, meetings.filter(item => !isClosed(item.date)).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 2)
        .map(item => ({ ...item, text: `${dateTime(item.date)} en ${item.place}. Orden del día: ${item.agenda.split('\n').join(' · ')}.` })), 'No hay juntas próximas.');
    }
    case 'polls':
      return answerList(feature, inScope(data.polls, scope).slice(0, 3).map(item => ({
        ...item, text: isClosed(item.end) ? item.options.map((option, index) => `${option}: ${item.counts[index]}`).join(' · ') :
          `Abierta hasta el ${dateTime(item.end)}. Los resultados se publican al cierre.`,
      })));
    case 'calendar': {
      const items = calendarItems(data, scope, role).filter(item => !isClosed(item.date)).slice(0, 4);
      return {
        text: items.length ? items.map(item => `${dateTime(item.date)} · ${item.title}`).join('\n') : 'No hay eventos próximos.',
        links: items.map(item => ({ feature: item.feature, id: item.id, title: item.title })),
      };
    }
    case 'reservations': {
      const reservations = inScope(data.reservations, scope).filter(item => properties.some(property => item.propertyId === property.id) && atDay(item.date, item.time).getTime() > Date.now());
      if (query.includes('mis') && reservations.length) return answerList(feature, reservations.slice(0, 4).map(item => ({
        id: item.id, title: spaces.find(value => value.id === item.spaceId)?.name ?? 'Reserva', text: dateTime(atDay(item.date, item.time).toISOString()),
      })));
      return { text: 'Puedes consultar y reservar por horas la pista de pádel, la pista de tenis, el gimnasio y la sala privada.', links: [{ feature, title: 'Consultar horarios' }] };
    }
    case 'contacts': {
      const contacts = inScope(data.contacts, scope);
      const specific = contacts.filter(item => normalize(item.role).split(/\s+/).some(word => word.length > 4 && query.includes(word)));
      return answerList(feature, (specific.length ? specific : contacts).slice(0, 5).map(item => ({
        title: houseAuthor(item.name, data.properties), text: `${item.role} · ${item.phones.join(' · ')}`,
      })));
    }
    case 'finances': {
      const { balance, income, expenses } = finances(data, scope);
      return { text: `Saldo de la demo: ${formatMoney(balance)}. Ingresos registrados: ${formatMoney(income)}. Gastos y devoluciones: ${formatMoney(expenses || 0)}.`, links: [{ feature, title: 'Ver movimientos' }] };
    }
    case 'receipts': {
      const receipts = inScope(data.receipts, scope).filter(item => properties.some(property => item.propertyId === property.id));
      return answerList(feature, receipts.slice(0, 4).map(item => ({
        ...item, title: `${properties.find(property => property.id === item.propertyId)?.label ?? ''} · ${item.period}`,
        text: `${formatMoney(item.amount)} · ${receiptStatuses[item.status]}`,
      })));
    }
    case 'properties':
      return answerList(feature, properties.slice(0, 5).map(item => ({ title: item.label, text: item.owner })));
    case 'vehicles':
      return { text: 'Introduce la matrícula completa en el buscador de vehículos de tu comunidad.', links: [{ feature, title: 'Buscar matrícula' }] };
    case 'notifications':
      return answerList(feature, visibleNotices(data, role, scope).filter(item => !item.readBy.includes(role)).slice(0, 3)
        .map(item => ({ title: item.title, text: item.text })), 'Tu bandeja está al día.');
    case 'private-chat':
    case 'chats':
      return answerList(feature, visibleThreads(data, role, scope, feature === 'private-chat').slice(0, 3)
        .map(item => ({ id: item.id, title: item.title, text: item.messages.at(-1)?.text })));
    case 'incidents':
      return answerList(feature, inScope(data.incidents, scope).slice(0, 3).map(item => ({
        ...item, text: `${incidentStatuses[item.status]} · ${item.history[0]?.text ?? item.text}`,
      })));
    case 'posts':
    case 'documents':
    case 'alerts':
    case 'circulars':
      return answerList(feature, inScope<Entry>(data[feature], scope).slice(0, 3));
    default:
      return { text: 'Consulta la agenda o el directorio para encontrar más información.', links: [] };
  }
}
