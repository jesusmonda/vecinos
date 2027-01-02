import type { DemoData, Entry, Scope, Thread } from './model';
import { atDay, offsetDay } from './time';

const stamp = (day: number, time = '10:00') => atDay(offsetDay(day), time).toISOString();
const entry = (id: string, scope: Scope, title: string, text: string, day: number, author = 'Administración'): Entry =>
  ({ id: 'demo2-' + id, scope, title, text, author, created: stamp(day) });
const file = (name: string, line: string) => ({ name: name + '.pdf', lines: [name, line] });

export function addHousingConversation(data: DemoData): DemoData {
  if (data.threads.some(thread => thread.id === 'demo3-housing')) return data;
  return { ...data, threads: [...data.threads, {
    id: 'demo3-housing', scope: 'global', title: 'Administración', propertyId: 'a2b', icon: 'briefcase',
    messages: [
      { id: 'demo3-msg1', sender: 'Lucía Martín', text: 'Hola, ¿sabéis cuándo termina la reparación del riego?', at: stamp(-1, '10:15') },
      { id: 'demo3-msg2', sender: 'Administración', text: '¡Hola, Lucía! El técnico termina mañana por la mañana.', at: stamp(-1, '10:32') },
      { id: 'demo3-msg3', sender: 'Lucía Martín', text: 'Perfecto, muchas gracias.', at: stamp(-1, '10:35') },
    ],
  }] };
}

export function addChatExamples(data: DemoData): DemoData {
  const examples: Thread[] = [
    { id: 'demo4-h1', scope: 'global', title: 'Administración', propertyId: 'a1a', icon: 'briefcase', messages: [
      { id: 'demo4-m1', sender: 'Javier Soto', text: '¿Podéis confirmar el horario de limpieza del garaje?', at: stamp(-2, '09:10') },
      { id: 'demo4-m2', sender: 'Administración', text: 'Será el viernes de 08:00 a 11:00. Gracias por consultar.', at: stamp(-2, '09:25') },
    ] },
    { id: 'demo4-h2', scope: 'global', title: 'Administración', propertyId: 'a1c', icon: 'briefcase', messages: [
      { id: 'demo4-m3', sender: 'Marta Romero', text: 'He visto una luz apagada junto a la piscina.', at: stamp(-1, '12:05') },
      { id: 'demo4-m4', sender: 'Administración', text: 'Gracias, hemos avisado al equipo de mantenimiento.', at: stamp(-1, '12:18') },
    ] },
    { id: 'demo4-h3', scope: 'global', title: 'Administración', propertyId: 'a4b', icon: 'briefcase', messages: [
      { id: 'demo4-m5', sender: 'Nuria Alba', text: '¿Dónde puedo consultar las normas de la sala privada?', at: stamp(0, '08:40') },
      { id: 'demo4-m6', sender: 'Administración', text: 'Están disponibles en Documentos, dentro del reglamento de reservas.', at: stamp(0, '09:02') },
    ] },
    { id: 'demo4-h4', scope: 'block', title: 'Administración', propertyId: 'a3a', icon: 'briefcase', messages: [
      { id: 'demo4-m7', sender: 'Elena Campos', text: 'Buenos días, necesito el certificado de cuotas del último trimestre.', at: stamp(-3, '10:15') },
      { id: 'demo4-m8', sender: 'Administración', text: 'Lo estamos preparando. Te avisaremos cuando esté disponible.', at: stamp(-3, '11:00') },
    ] },
  ];
  return { ...data, threads: merge(data.threads, examples) };
}

function merge<T extends { id: string }>(existing: T[], examples: T[]): T[] {
  const ids = new Set(existing.map(item => item.id));
  const merged = [...examples.filter(item => !ids.has(item.id)), ...existing];
  return merged.every((item): item is T & { created: string } => 'created' in item && typeof item.created === 'string')
    ? merged.sort((a, b) => b.created.localeCompare(a.created))
    : merged;
}

export function addDemoExamples(data: DemoData): DemoData {
  return {
    ...data,
    properties: merge(data.properties, [
      { id: 'demo2-a2a', label: 'Bloque A · 2.º A', owner: 'Clara León', email: 'clara@example.com' },
      { id: 'demo2-a3b', label: 'Bloque A · 3.º B', owner: 'Álvaro Gil', email: 'alvaro@example.com' },
      { id: 'demo2-a4a', label: 'Bloque A · 4.º A', owner: 'Sara Martín', email: 'sara@example.com' },
      { id: 'demo2-a5b', label: 'Bloque A · 5.º B', owner: 'Hugo Pérez', email: 'hugo@example.com' },
    ]),
    tenants: merge(data.tenants, [
      { id: 'demo2-tn1', propertyId: 'demo2-a2a', name: 'Irene Vega', email: 'irene@example.com', state: 'active' },
      { id: 'demo2-tn2', propertyId: 'demo2-a4a', name: 'Leo Castro', email: 'leo@example.com', state: 'invited' },
    ]),
    vehicles: merge(data.vehicles, [
      { id: 'demo2-v1', propertyId: 'a2b', plate: '9046 NPK', spot: 'A-025' },
      { id: 'demo2-v2', propertyId: 'demo2-a2a', plate: '3158 MXL', spot: 'A-026' },
      { id: 'demo2-v3', propertyId: 'demo2-a3b', plate: '7281 LHS', spot: 'A-027' },
    ]),
    circulars: merge(data.circulars, [
      { ...entry('c1', 'global', 'Apertura de la piscina', 'La piscina abrirá de 10:00 a 21:00. El acceso se realizará con la tarjeta de residente.', -2), readers: ['admin'], files: [file('Normas de piscina', 'Acceso de 10:00 a 21:00.')] },
      { ...entry('c2', 'block', 'Inspección de instalaciones eléctricas', 'El martes se revisarán los cuadros eléctricos de las zonas comunes.', -5), readers: ['owner', 'admin'] },
      { ...entry('c3', 'global', 'Recogida de residuos voluminosos', 'El servicio municipal recogerá muebles el primer jueves de cada mes.', -9), readers: ['admin'] },
      { ...entry('c4', 'block', 'Mantenimiento de puertas de garaje', 'Se revisarán los mandos y sensores de seguridad del garaje.', -12), readers: ['owner', 'admin'] },
    ]),
    alerts: merge(data.alerts, [
      entry('u1', 'global', 'Acceso temporal al jardín', 'El camino norte permanecerá cerrado durante la poda. Utiliza la entrada junto a las pistas.', -1),
      entry('u2', 'block', 'Puerta del garaje en revisión', 'El acceso está operativo con apertura manual hasta finalizar la reparación.', -3),
    ]),
    polls: merge(data.polls, [
      { ...entry('p1', 'block', 'Color de las paredes del portal', 'Selecciona el acabado para la próxima pintura del portal.', -1), end: stamp(10, '20:00'), options: ['Marfil', 'Arena', 'Gris claro'], counts: [2, 1, 0], voted: ['a1a', 'a1c', 'a4b'], anonymous: true },
      { ...entry('p2', 'block', 'Renovación del felpudo de entrada', 'Votación de la propuesta de renovación.', -28), end: stamp(-16), options: ['A favor', 'En contra'], counts: [6, 2], voted: ['a1a', 'a1c', 'a4b', 'a5a', 'demo2-a2a', 'demo2-a3b', 'demo2-a4a', 'demo2-a5b'], anonymous: true },
    ]),
    meetings: merge(data.meetings, [
      { ...entry('j1', 'block', 'Junta extraordinaria de mantenimiento', 'Revisión de propuestas para el garaje.', -2), date: stamp(14, '19:30'), place: 'Sala de reuniones · Portal A', agenda: 'Presupuesto del garaje\nTurno de preguntas', attendance: [], comments: [] },
    ]),
    posts: merge(data.posts, [
      { ...entry('post1', 'global', 'Clases de yoga en el jardín', 'El domingo hacemos una sesión suave al aire libre. Traed esterilla.', -2, 'Clara León'), category: 'event', date: stamp(5, '10:00'), comments: [] },
      { ...entry('post2', 'block', 'Bicicleta infantil en el trastero', '¿Alguien reconoce esta bicicleta? Lleva varios días junto a la entrada.', -3, 'Pablo Vidal'), category: 'lost-and-found', comments: [] },
      { ...entry('post3', 'global', 'Gracias al equipo de limpieza', 'Las zonas comunes están estupendas esta semana.', -6, 'Nuria Alba'), category: 'general', comments: [] },
      { ...entry('post4', 'block', 'Grupo de paseo de los sábados', 'Nos encontramos a las 09:30 en la entrada principal.', -4, 'Sara Martín'), category: 'event', date: stamp(12, '09:30'), comments: [] },
    ]),
    incidents: merge(data.incidents, [
      { ...entry('i1', 'block', 'Portero automático sin sonido', 'El timbre del 1.º C no se escucha.', -3, 'Marta Romero'), place: 'Portal A', status: 'in-progress', history: [{ id: 'demo2-h1', status: 'in-progress', author: 'Administración', text: 'Técnico avisado para mañana.', at: stamp(-1) }] },
      { ...entry('i2', 'global', 'Banco del jardín reparado', 'Una de las tablas estaba suelta.', -10, 'Clara León'), place: 'Jardín central', status: 'resolved', history: [{ id: 'demo2-h2', status: 'resolved', author: 'Administración', text: 'Tabla sustituida y banco disponible.', at: stamp(-7) }] },
      { ...entry('i3', 'global', 'Falta jabón en vestuarios', 'Se han agotado los dispensadores del vestuario norte.', -1, 'Lucía Martín'), place: 'Vestuarios', status: 'in-progress', history: [] },
    ]),
    documents: merge(data.documents, [
      { ...entry('d1', 'global', 'Plano de instalaciones', 'Distribución de pistas, piscina y zonas verdes.', -14), category: 'other', files: [file('Plano de instalaciones', 'Plano de referencia de las zonas comunes.')] },
      { ...entry('d2', 'block', 'Protocolo de emergencias', 'Contactos y pautas de actuación en el portal.', -8), category: 'rules', files: [file('Protocolo de emergencias', 'En caso de emergencia, llama al 112.')] },
      { ...entry('d3', 'global', 'Reglamento de reservas', 'Condiciones de uso de las instalaciones.', -20), category: 'rules', files: [file('Reglamento de reservas', 'Reserva una hora por turno.')] },
    ]),
    events: merge(data.events, [
      { ...entry('e1', 'global', 'Limpieza de la piscina', 'Limpieza preventiva antes de la apertura.', -2), date: stamp(3, '08:00'), category: 'maintenance' },
      { ...entry('e2', 'block', 'Revisión de extintores', 'Inspección anual de equipos.', -2), date: stamp(8, '11:00'), category: 'maintenance' },
      { ...entry('e3', 'global', 'Mercadillo vecinal', 'Intercambio de libros y objetos en la plaza.', -1), date: stamp(15, '11:00'), category: 'community-event' },
      { ...entry('e4', 'block', 'Limpieza del garaje', 'Retira los vehículos de los pasillos.', -1), date: stamp(6, '09:00'), category: 'maintenance' },
      { ...entry('e5', 'global', 'Revisión de iluminación exterior', 'Comprobación de las luminarias del paseo.', -12), date: stamp(-4), category: 'maintenance' },
    ]),
    reservations: merge(data.reservations, [
      { id: 'demo2-r1', scope: 'global', spaceId: 'gym', date: offsetDay(2), time: '09:00', propertyId: 'a2b' },
      { id: 'demo2-r2', scope: 'global', spaceId: 'function-room', date: offsetDay(7), time: '19:00', propertyId: 'demo2-a2a' },
      { id: 'demo2-r3', scope: 'global', spaceId: 'padel', date: offsetDay(4), time: '16:00', propertyId: 'a1c' },
    ]),
    movements: merge(data.movements, [
      { id: 'demo2-m1', scope: 'global', title: 'Reparación de aspersores', category: 'maintenance', date: offsetDay(-1), amount: -185 },
      { id: 'demo2-m2', scope: 'global', title: 'Cuotas extraordinarias', category: 'fees', date: offsetDay(-11), amount: 1250 },
      { id: 'demo2-m3', scope: 'block', title: 'Revisión de extintores', category: 'maintenance', date: offsetDay(-2), amount: -92 },
      { id: 'demo2-m4', scope: 'block', title: 'Material de limpieza', category: 'cleaning', date: offsetDay(-8), amount: -48.6 },
    ]),
    receipts: merge(data.receipts, [
      { id: 'demo2-rc1', scope: 'block', propertyId: 'a2b', period: 'Cuota anterior', date: offsetDay(-65), amount: 72.5, status: 'paid', reference: 'RC-A2B-029' },
      { id: 'demo2-rc2', scope: 'block', propertyId: 'a2b', period: 'Derrama de iluminación', date: offsetDay(-12), amount: 35, status: 'pending', reference: 'RC-A2B-D01' },
      { id: 'demo2-rc3', scope: 'block', propertyId: 'a1a', period: 'Cuota reciente', date: offsetDay(-3), amount: 71, status: 'paid', reference: 'RC-A1A-031' },
      { id: 'demo2-rc4', scope: 'block', propertyId: 'demo2-a2a', period: 'Cuota reciente', date: offsetDay(-3), amount: 69, status: 'returned', reference: 'RC-A2A-031' },
      { id: 'demo2-rc5', scope: 'block', propertyId: 'demo2-a3b', period: 'Cuota reciente', date: offsetDay(-3), amount: 74, status: 'pending', reference: 'RC-A3B-031' },
    ]),
    threads: merge(data.threads, [
      { id: 'demo2-t1', scope: 'global', title: 'Deporte en Los Olivos', icon: 'activity', messages: [
        { id: 'demo2-msg1', sender: 'Clara León', text: '¿Alguien se apunta a jugar al pádel esta semana?', at: stamp(-1, '16:10') },
        { id: 'demo2-msg2', sender: 'Javier Soto', text: 'Yo puedo el jueves por la tarde.', at: stamp(-1, '16:24') },
      ] },
      { id: 'demo2-t2', scope: 'block', title: 'Administración', propertyId: 'a3a', icon: 'briefcase', messages: [
        { id: 'demo2-msg3', sender: 'Elena Campos', text: '¿Podéis enviarme el certificado de cuotas?', at: stamp(-2, '11:15') },
        { id: 'demo2-msg4', sender: 'Administración', text: 'Por supuesto, lo prepararemos esta semana.', at: stamp(-2, '12:00') },
      ] },
    ]),
    notices: merge(data.notices, [
      { id: 'demo2-n1', scope: 'global', title: 'Apertura de la piscina', text: 'Nueva circular disponible.', at: stamp(-2), feature: 'circulars', targetId: 'demo2-c1', readBy: ['admin'] },
      { id: 'demo2-n2', scope: 'block', title: 'Color de las paredes del portal', text: 'Ya puedes participar en la encuesta.', at: stamp(-1), feature: 'polls', targetId: 'demo2-p1', readBy: ['admin'] },
      { id: 'demo2-n3', scope: 'global', title: 'Banco del jardín reparado', text: 'La incidencia se ha resuelto.', at: stamp(-7), feature: 'incidents', targetId: 'demo2-i2', readBy: ['owner', 'admin'] },
      { id: 'demo2-n4', scope: 'block', title: 'Junta extraordinaria de mantenimiento', text: 'Consulta la convocatoria.', at: stamp(-2), feature: 'meetings', targetId: 'demo2-j1', readBy: ['admin'] },
    ]),
    contacts: merge(data.contacts, [
      { id: 'demo2-co1', scope: 'global', name: 'Piscina Azul', role: 'Mantenimiento de piscina', phones: ['+34 910 000 107'], icon: 'droplet' },
      { id: 'demo2-co2', scope: 'global', name: 'Jardines Norte', role: 'Jardinería', phones: ['+34 910 000 108'], icon: 'sun' },
      { id: 'demo2-co3', scope: 'block', name: 'Electro Servicios', role: 'Electricidad', phones: ['+34 910 000 109'], icon: 'zap' },
    ]),
  };
}
