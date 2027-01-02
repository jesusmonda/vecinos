import { ownerEmail, users } from './access';
import type { DemoData, Entry, Scope } from './model';
import { atDay, formatDate, offsetDay } from './time';

const admin = users.admin.name;
const owner = users.owner.name;
const stamp = (day: number, time = '10:00') => atDay(offsetDay(day), time).toISOString();
const file = (name: string, ...lines: string[]) => ({ name: `${name}.pdf`, lines: [name, ...lines] });
const entry = (id: string, scope: Scope, title: string, text: string, day: number, author = admin): Entry =>
  ({ id, scope, title, text, author, created: stamp(day) });

export function seedDemo(): DemoData {
  return {
    communities: {
      global: { name: 'Residencial Los Olivos', subtitle: 'Comunidad general', address: 'Paseo de los Olivos, 24 · Madrid' },
      block: { name: 'Los Olivos · Bloque A', subtitle: 'Comunidad de bloque', address: 'Paseo de los Olivos, 24 · Portal A', parent: 'global' },
    },
    properties: [
      { id: 'a2b', label: 'Bloque A · 2.º B', owner, email: ownerEmail },
      { id: 'a3a', label: 'Bloque A · 3.º A', owner, email: ownerEmail },
      { id: 'a1a', label: 'Bloque A · 1.º A', owner: 'Javier Soto', email: 'javier@example.com' },
      { id: 'a1c', label: 'Bloque A · 1.º C', owner: 'Marta Romero', email: 'marta@example.com' },
      { id: 'a4b', label: 'Bloque A · 4.º B', owner: 'Nuria Alba', email: 'nuria@example.com' },
      { id: 'a5a', label: 'Bloque A · 5.º A', owner: 'Pablo Vidal', email: 'pablo@example.com' },
    ],
    tenants: [{ id: 'tenant', propertyId: 'a3a', name: 'Elena Campos', email: 'elena@example.com', state: 'active' }],
    vehicles: [
      { id: 'v1', propertyId: 'a2b', plate: '4728 LTM', spot: 'A-024' },
      { id: 'v2', propertyId: 'a1a', plate: '1834 MBD', spot: 'A-019' },
      { id: 'v3', propertyId: 'a1c', plate: '6251 LRV', spot: 'A-021' },
    ],
    circulars: [
      { ...entry('c1', 'global', 'Horario de las zonas comunes', 'El gimnasio abre todos los días de 07:00 a 22:00. Las pistas y la sala privada se reservan desde la aplicación. Consulta el documento para ver las normas de uso.', -1),
        readers: ['admin'], files: [file('Horario de zonas comunes', 'Gimnasio: 07:00 a 22:00.', 'Pistas y sala privada: con reserva.')] },
      { ...entry('c2', 'global', 'Plan de jardinería de temporada', 'Se sustituirán varias plantas de la zona de paso por especies de bajo consumo de agua.', -8), readers: ['owner', 'admin'] },
      { ...entry('c3', 'block', 'Nueva empresa de limpieza', 'El servicio de limpieza del portal pasa a realizarse los lunes, miércoles y viernes entre las 08:00 y las 10:00.', -2), readers: ['admin'] },
    ],
    alerts: [
      entry('u1', 'global', 'Corte de agua en zonas comunes', 'El riego y los vestuarios estarán sin agua mañana de 09:00 a 11:00 por una reparación. El suministro en las viviendas seguirá operativo.', 0),
      entry('u2', 'block', 'Revisión del ascensor del portal A', 'El ascensor estará fuera de servicio mañana de 10:00 a 12:00 por una revisión técnica.', -1),
    ],
    polls: [
      { ...entry('p1', 'block', 'Iluminación LED en el portal', 'Elige si prefieres sustituir la iluminación del portal por luminarias LED con sensor.', -2),
        end: stamp(6, '20:00'), options: ['A favor', 'En contra', 'Abstención'], counts: [2, 0, 1], voted: ['a1a', 'a1c', 'a4b'], anonymous: true,
        files: [file('Presupuesto iluminación', 'Sustitución de luminarias: 1.480 EUR.', 'Incluye instalación y retirada.')] },
      { ...entry('p0', 'block', 'Nuevo felpudo para el portal', 'Selección del felpudo de acceso al portal A.', -24),
        end: stamp(-10, '20:00'), options: ['Fibra de coco', 'Goma reciclada'], counts: [4, 2], voted: ['a2b', 'a3a', 'a1a', 'a1c', 'a4b', 'a5a'], anonymous: true },
    ],
    meetings: [
      { ...entry('j1', 'block', 'Junta ordinaria del Bloque A', 'Convocatoria para todas las propiedades del portal A.', -4), date: stamp(4, '19:00'), place: 'Sala de reuniones · Portal A',
        agenda: 'Revisión de cuentas\nPresupuesto de iluminación LED\nRuegos y preguntas', pollIds: ['p1'], attendance: [],
        comments: [{ id: 'cm1', author: 'Marta Romero', text: '¿Podremos revisar el presupuesto antes de la junta?', at: stamp(-1) }],
        files: [file('Convocatoria junta ordinaria', 'Revisión de cuentas.', 'Presupuesto de iluminación LED.', 'Ruegos y preguntas.')] },
      { ...entry('j0', 'block', 'Junta de cierre de ejercicio', 'Revisión del ejercicio y del plan de mantenimiento.', -30), date: stamp(-15, '18:30'), place: 'Sala de reuniones · Portal A',
        agenda: 'Aprobación de cuentas\nPlan de mantenimiento', attendance: ['a2b', 'a3a', 'a1a', 'a4b'], finalized: true,
        conclusions: 'Cuentas aprobadas. Se revisarán las luminarias del portal en la próxima junta.', minutes: [file('Acta del cierre de ejercicio', 'Asistieron cuatro propiedades.', 'Se aprobaron las cuentas del ejercicio.')] },
    ],
    posts: [
      { ...entry('pub1', 'global', 'Comida de vecinos en el jardín', 'Nos juntamos a comer en la zona de picnic. Trae algo para compartir. ¡Nos vemos allí!', -1, 'Marta Romero'), category: 'event', date: stamp(9, '13:30'), comments: [] },
      { ...entry('pub2', 'global', 'Llaves encontradas junto a la pista', 'Las he dejado en conserjería. Tienen un llavero azul.', -3, 'Javier Soto'), category: 'lost-and-found', comments: [] },
      { ...entry('pub3', 'block', 'Intercambio de plantas', 'Voy a dejar esquejes de monstera en el portal el sábado. Quien quiera puede llevar los suyos.', -3, owner), category: 'general', comments: [] },
    ],
    incidents: [
      { ...entry('i1', 'global', 'Fuga en el riego del jardín', 'Hay un charco junto al camino de entrada a las pistas.', -2, owner), place: 'Jardín central', status: 'in-progress',
        history: [{ id: 'h1', status: 'in-progress', author: admin, text: 'Mantenimiento ha localizado la fuga. Reparación programada para mañana.', at: stamp(-1) }] },
      { ...entry('i2', 'block', 'Bombilla fundida en el rellano', 'La luz del rellano parpadea desde ayer.', -5, 'Javier Soto'), place: 'Portal A · Primera planta', status: 'in-progress', history: [] },
    ],
    documents: [
      { ...entry('d1', 'global', 'Normas de zonas comunes', 'Pautas para el gimnasio, las pistas, el jardín y la sala privada.', -12), category: 'rules',
        files: [file('Normas de zonas comunes', 'Respeta el horario de las zonas comunes.', 'Deja cada instalación en buen estado después de su uso.')] },
      { ...entry('d2', 'block', 'Estatutos del Bloque A', 'Documento de referencia de la comunidad del bloque.', -20), category: 'bylaws',
        files: [file('Estatutos del Bloque A', 'Documento de demostración.', 'Organización y uso de los espacios del Portal A.')] },
    ],
    events: [
      { ...entry('e1', 'global', 'Revisión del riego', 'El equipo de mantenimiento revisará aspersores y válvulas del jardín central.', -2), date: stamp(2, '09:00'), category: 'maintenance' },
      { ...entry('e2', 'global', 'Vence el contrato de jardinería', 'Revisión del contrato anual de jardinería y riego.', -4), date: stamp(17), category: 'contract-expiration' },
      { ...entry('e3', 'block', 'Mantenimiento del ascensor', 'Revisión preventiva en Portal A.', -3), date: stamp(1, '10:00'), category: 'maintenance' },
      { ...entry('e4', 'block', 'Vence el contrato de limpieza', 'Revisión del contrato de limpieza del portal.', -3), date: stamp(23), category: 'contract-expiration' },
    ],
    reservations: [
      { id: 'r1', scope: 'global', spaceId: 'padel', date: offsetDay(1), time: '18:00', propertyId: 'a2b' },
      { id: 'r2', scope: 'global', spaceId: 'tennis', date: offsetDay(0), time: '17:00', propertyId: 'a1a' },
    ],
    movements: [
      { id: 'm1', scope: 'global', title: 'Remesa de cuotas', category: 'fees', date: offsetDay(-6), amount: 6240 },
      { id: 'm2', scope: 'global', title: 'Mantenimiento del jardín', category: 'maintenance', date: offsetDay(-4), amount: -820 },
      { id: 'm3', scope: 'global', title: 'Suministro eléctrico', category: 'utilities', date: offsetDay(-2), amount: -347.8 },
      { id: 'm4', scope: 'global', title: 'Seguro de zonas comunes', category: 'insurance', date: offsetDay(-9), amount: -485.5 },
      { id: 'm5', scope: 'block', title: 'Cuotas ordinarias', category: 'fees', date: offsetDay(-7), amount: 1940 },
      { id: 'm6', scope: 'block', title: 'Limpieza del portal', category: 'cleaning', date: offsetDay(-6), amount: -310 },
      { id: 'm7', scope: 'block', title: 'Mantenimiento del ascensor', category: 'maintenance', date: offsetDay(-4), amount: -159.4 },
      { id: 'm8', scope: 'block', title: 'Suministro eléctrico', category: 'utilities', date: offsetDay(-3), amount: -104.25 },
    ],
    receipts: [
      { id: 'rc1', scope: 'block', propertyId: 'a2b', period: 'Cuota reciente', date: offsetDay(-3), amount: 72.5, status: 'pending', reference: 'RC-A2B-031' },
      { id: 'rc2', scope: 'block', propertyId: 'a2b', period: `Cuota · ${formatDate(offsetDay(-35), { month: 'long' })}`, date: offsetDay(-35), amount: 72.5, status: 'paid', reference: 'RC-A2B-030' },
      { id: 'rc3', scope: 'block', propertyId: 'a3a', period: 'Cuota reciente', date: offsetDay(-3), amount: 68, status: 'paid', reference: 'RC-A3A-031' },
      { id: 'rc4', scope: 'block', propertyId: 'a1c', period: 'Cuota reciente', date: offsetDay(-3), amount: 70, status: 'pending', reference: 'RC-A1C-031' },
    ],
    threads: [
      { id: 't1', scope: 'global', title: 'Vecinos de Los Olivos', icon: 'users', messages: [
        { id: 'msg1', sender: 'Marta Romero', text: '¡Hola! He publicado la comida de vecinos en el tablón.', at: stamp(-1, '17:20') },
        { id: 'msg2', sender: owner, text: '¡Qué bien! Llevo una tortilla.', at: stamp(-1, '17:25') },
        { id: 'msg3', sender: 'Javier Soto', text: 'Yo llevaré algo de beber 🙌', at: stamp(-1, '17:31') },
      ] },
      { id: 't2', scope: 'block', title: 'Vecinos del Bloque A', icon: 'home', messages: [
        { id: 'msg4', sender: 'Nuria Alba', text: 'Ya está publicada la convocatoria de la próxima junta.', at: stamp(-2, '12:20') },
      ] },
      { id: 't3', scope: 'block', title: 'Administración', propertyId: 'a2b', icon: 'briefcase', messages: [
        { id: 'msg5', sender: admin, text: 'Hola, Lucía. Puedes escribirnos aquí para solicitar un recibo, certificado o resolver una duda privada.', at: stamp(-4, '09:20') },
      ] },
    ],
    notices: [
      { id: 'n1', scope: 'global', title: 'Corte de agua en zonas comunes', text: 'Aviso urgente de administración.', at: stamp(0), feature: 'alerts', targetId: 'u1', readBy: ['admin'] },
      { id: 'n2', scope: 'global', title: 'Horario de las zonas comunes', text: 'Nueva circular pendiente de confirmar.', at: stamp(-1), feature: 'circulars', targetId: 'c1', readBy: ['admin'] },
      { id: 'n3', scope: 'block', title: 'Junta ordinaria del Bloque A', text: 'Ya puedes consultar la convocatoria y el orden del día.', at: stamp(-4), feature: 'meetings', targetId: 'j1', readBy: ['admin'] },
      { id: 'n4', scope: 'block', title: 'Cuota pendiente · 2.º B', text: 'Revisa el estado de la cuota en tus recibos. Si ya la has abonado, contacta con administración.', at: stamp(-2), feature: 'receipts', targetId: 'rc1', propertyId: 'a2b', readBy: ['admin'] },
      { id: 'n5', scope: 'block', title: 'Nueva empresa de limpieza', text: 'Nueva circular pendiente de confirmar.', at: stamp(-2), feature: 'circulars', targetId: 'c3', readBy: ['admin'] },
    ],
    contacts: [
      { id: 'cg1', scope: 'global', name: 'Administración', role: 'Administración de fincas', phones: ['+34 910 000 101', '+34 910 000 110'], icon: 'briefcase' },
      { id: 'cg2', scope: 'global', name: 'Marta Romero', role: 'Presidenta', phones: ['+34 910 000 102'], icon: 'user' },
      { id: 'cg3', scope: 'global', name: 'Conserjería y mantenimiento', role: 'Instalaciones', phones: ['+34 910 000 103'], icon: 'tool' },
      { id: 'cb1', scope: 'block', name: 'Administración', role: 'Administración de fincas', phones: ['+34 910 000 101', '+34 910 000 110'], icon: 'briefcase' },
      { id: 'cb2', scope: 'block', name: 'Javier Soto', role: 'Presidente', phones: ['+34 910 000 104'], icon: 'user' },
      { id: 'cb3', scope: 'block', name: 'Nuria Alba', role: 'Limpieza del portal', phones: ['+34 910 000 105'], icon: 'wind' },
      { id: 'cb4', scope: 'block', name: 'Mantenimiento del ascensor', role: 'Servicio técnico', phones: ['+34 910 000 106'], icon: 'tool' },
    ],
  };
}
