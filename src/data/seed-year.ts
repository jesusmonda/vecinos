import { administrationName, ownerEmail, users } from './access';
import type { DemoData, Entry, Notice, Scope } from './model';

const months = [
  ['Piscina', 'Revisión de la piscina', 'Piscina comunitaria', 'Se revisaron los filtros y el sistema de depuración.'],
  ['Jardines', 'Poda de arbolado', 'Jardín central', 'El equipo de jardinería completó la poda de las zonas de paso.'],
  ['Ascensores', 'Inspección de ascensores', 'Portal A', 'Se realizó la revisión técnica de los ascensores.'],
  ['Garaje', 'Mantenimiento del garaje', 'Garaje', 'Se comprobaron los sensores y las puertas de acceso.'],
  ['Gimnasio', 'Revisión del gimnasio', 'Gimnasio', 'Se revisaron los equipos y se sustituyeron las piezas desgastadas.'],
  ['Iluminación', 'Renovación de luminarias', 'Zonas comunes', 'Se sustituyeron las luminarias que presentaban fallos.'],
  ['Limpieza', 'Plan de limpieza', 'Portal A', 'Se actualizó el calendario de limpieza de zonas comunes.'],
  ['Seguridad', 'Inspección de extintores', 'Zonas comunes', 'Se completó la inspección periódica de los extintores.'],
  ['Riego', 'Ajuste del riego', 'Jardín central', 'Se ajustaron los horarios del riego automático.'],
  ['Pistas', 'Puesta a punto de las pistas', 'Pistas deportivas', 'Se revisaron las superficies y el cerramiento de las pistas.'],
  ['Accesos', 'Revisión de accesos', 'Entrada principal', 'Se comprobaron los lectores de tarjetas y los cierres.'],
  ['Sala privada', 'Mantenimiento de la sala', 'Sala privada', 'Se revisó el mobiliario y la iluminación de la sala.'],
];

export function addYearExamples(data: DemoData): DemoData {
  const next = {
    ...data, alerts: [...data.alerts], circulars: [...data.circulars], incidents: [...data.incidents],
    posts: [...data.posts], events: [...data.events], meetings: [...data.meetings],
    polls: [...data.polls], documents: [...data.documents], movements: [...data.movements],
    receipts: [...data.receipts], reservations: [...data.reservations], notices: [...data.notices],
    threads: data.threads.map(thread => ({ ...thread, messages: [...thread.messages] })),
  };
  const ownerProperty = data.properties.find(property => property.email.toLowerCase() === ownerEmail);
  const now = new Date();
  function stamp(month: number, day: number, hour = 10) {
    return new Date(now.getFullYear(), now.getMonth() - 12 + month, day, hour).toISOString();
  }
  function add<T extends { id: string }>(list: T[], item: T) {
    if (!list.some(existing => existing.id === item.id)) list.push(item);
  }
  months.forEach(([topic, title, place, description], month) => {
    const key = `year-${month}`;
    const scope: Scope = month % 3 === 0 ? 'block' : 'global';
    const base = (suffix: string, heading: string, text: string, day: number): Entry => ({
      id: `${key}-${suffix}`, scope, title: heading, text, author: administrationName, created: stamp(month, day),
    });
    const circular = { ...base('c', `Balance mensual · ${topic}`, description, 5), readers: month < 10 ? ['admin', 'owner'] : ['admin'] };
    add(next.circulars, circular);
    const incident = {
      ...base('i', `${title} · seguimiento`, `Se notificó una incidencia en ${place.toLowerCase()}. ${description}`, 9),
      author: users.owner.name, place,
      status: month === 11 ? 'in-progress' as const : 'resolved' as const,
      history: [{ id: `${key}-h`, status: month === 11 ? 'in-progress' as const : 'resolved' as const, author: administrationName, text: month === 11 ? 'El equipo técnico está revisando la incidencia.' : 'Trabajo finalizado y zona disponible.', at: stamp(month, 14) }],
    };
    add(next.incidents, incident);
    add(next.posts, {
      ...base('p', `Encuentro vecinal · ${topic}`, `Nos reunimos en ${place.toLowerCase()} para compartir propuestas de mejora. ¡Nos vemos allí!`, 12),
      author: month % 2 ? users.owner.name : 'Marta Romero', category: 'event', date: stamp(month, 22, 18),
      comments: month % 2 ? [] : [{ id: `${key}-comment`, author: users.owner.name, text: 'Gracias por organizarlo.', at: stamp(month, 13) }],
    });
    add(next.events, { ...base('e', title, description, 4), date: stamp(month, 18, 9), category: 'maintenance' });
    add(next.movements, {
      id: `${key}-m`, scope, title, category: 'maintenance', date: stamp(month, 20).slice(0, 10), amount: -(145 + month * 23.5),
    });
    if (ownerProperty) {
      add(next.receipts, {
        id: `${key}-r`, scope: 'block', propertyId: ownerProperty.id, period: `Cuota · ${new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(new Date(stamp(month, 1)))}`,
        date: stamp(month, 3).slice(0, 10), amount: 72.5, status: month === 8 ? 'returned' : 'paid', reference: `RC-HIST-${month + 1}`,
      });
      add(next.reservations, {
        id: `${key}-res`, scope: 'global', propertyId: ownerProperty.id,
        spaceId: ['padel', 'tennis', 'gym', 'function-room'][month % 4], date: stamp(month, 21).slice(0, 10), time: '18:00',
      });
    }
    if (month % 3 === 0) {
      const namedVotes = month % 2 !== 0 ? Object.fromEntries(data.properties.slice(0, 8)
        .map((property, index) => [property.id, index < 5 ? 0 : index < 7 ? 1 : 2])) : undefined;
      const meeting = {
        ...base('j', `Junta de seguimiento · ${topic}`, 'Revisión de las actuaciones y de las cuentas de la comunidad.', 6),
        scope: 'block' as const, date: stamp(month, 24, 19), place: 'Sala de reuniones · Portal A',
        agenda: 'Estado de las actuaciones\nRevisión de cuentas\nRuegos y preguntas',
        attendance: ownerProperty ? [ownerProperty.id] : [], finalized: true,
        conclusions: 'Se revisaron las actuaciones y se aprobaron los siguientes pasos.',
      };
      add(next.meetings, meeting);
      add(next.polls, {
        ...base('v', `Propuesta de mejora · ${topic}`, 'Votación sobre la propuesta de mejora presentada a la comunidad.', 7),
        scope: 'block' as const, end: stamp(month, 16, 20), options: ['A favor', 'En contra', 'Abstención'],
        counts: [5, 2, 1], voted: namedVotes ? Object.keys(namedVotes) : ownerProperty ? [ownerProperty.id] : [],
        anonymous: month % 2 === 0, namedVotes,
      });
      add(next.documents, {
        ...base('d', `Informe de mantenimiento · ${topic}`, description, 25), category: 'other',
        files: [{ name: `Informe de ${topic.toLowerCase()}.pdf`, lines: [title, description] }],
      });
    }
    const notices: Notice[] = [
      { id: `${key}-nc`, scope, title: circular.title, text: circular.text, at: circular.created, feature: 'circulars', targetId: circular.id, readBy: month < 10 ? ['admin', 'owner'] : ['admin'] },
      { id: `${key}-ni`, scope, title: incident.title, text: incident.text, at: stamp(month, 14), feature: 'incidents', targetId: incident.id, readBy: ['admin', 'owner'] },
    ];
    notices.push(
      { id: `${key}-np`, scope, title: `Encuentro vecinal · ${topic}`, text: 'Publicación en el tablón de la comunidad.',
        at: stamp(month, 12), feature: 'posts', targetId: `${key}-p`, readBy: ['admin', 'owner'] },
      { id: `${key}-ne`, scope, title, text: description, at: stamp(month, 4), feature: 'calendar',
        targetId: `${key}-e`, readBy: month % 2 ? ['admin'] : ['admin', 'owner'] },
    );
    if (month % 3 === 0) {
      add(next.alerts, { ...base('a', `Intervención técnica · ${topic}`,
        `Se avisó a la comunidad de la intervención en ${place.toLowerCase()}. ${description}`, 3), location: place });
      notices.push(
        { id: `${key}-na`, scope, title: `Intervención técnica · ${topic}`, text: description,
          at: stamp(month, 3), feature: 'alerts', targetId: `${key}-a`, readBy: ['admin', 'owner'] },
        { id: `${key}-nj`, scope: 'block', title: `Junta de seguimiento · ${topic}`, text: 'Acta de la junta disponible.',
          at: stamp(month, 25), feature: 'meetings', targetId: `${key}-j`, readBy: ['admin', 'owner'] },
        { id: `${key}-nv`, scope: 'block', title: `Propuesta de mejora · ${topic}`, text: 'Resultados de la votación disponibles.',
          at: stamp(month, 17), feature: 'polls', targetId: `${key}-v`, readBy: ['admin', 'owner'] },
        { id: `${key}-nd`, scope, title: `Informe de mantenimiento · ${topic}`, text: 'Informe disponible en Documentos.',
          at: stamp(month, 25), feature: 'documents', targetId: `${key}-d`, readBy: ['admin', 'owner'] },
      );
    }
    if (ownerProperty && month % 3 === 1) {
      notices.push({ id: `${key}-nr`, scope: 'block', propertyId: ownerProperty.id, title: 'Cuota mensual',
        text: 'Consulta el recibo de este periodo.', at: stamp(month, 3), feature: 'receipts',
        targetId: `${key}-r`, readBy: ['admin', 'owner'] });
    }
    notices.forEach(notice => add(next.notices, notice));
    for (const thread of next.threads.filter(item => !item.propertyId && !item.participants && item.scope === scope)) {
      add(thread.messages, { id: `${key}-msg`, sender: month % 2 ? users.owner.name : 'Marta Romero', text: `Gracias por la información sobre ${topic.toLowerCase()}.`, at: stamp(month, 15, 17) });
      thread.messages.sort((a, b) => a.at.localeCompare(b.at));
    }
  });
  if (ownerProperty) {
    add(next.polls, {
      id: 'year-open-voted', scope: 'block', title: 'Horario de limpieza del portal',
      text: 'Elige el horario preferido para la limpieza semanal.', author: administrationName,
      created: stamp(11, 26), end: new Date(now.getFullYear(), now.getMonth() + 1, 10, 20).toISOString(),
      options: ['Mañana', 'Tarde'], counts: [3, 2], voted: [ownerProperty.id], anonymous: true,
    });
  }
  return next;
}

export function addReadNoticeExamples(data: DemoData): DemoData {
  const readIds = new Set(['n2', 'demo2-n1']);
  const pendingForAdmin = new Set(['year-11-nc', 'year-10-ni', 'year-9-nc']);
  return { ...data, notices: data.notices.map(notice => {
    if (pendingForAdmin.has(notice.id)) return { ...notice, readBy: notice.readBy.filter(role => role !== 'admin') };
    return readIds.has(notice.id) && !notice.readBy.includes('owner')
      ? { ...notice, readBy: [...notice.readBy, 'owner'] } : notice;
  }) };
}
