import type { Alert } from './model';
import { formatDate, offsetDay } from './time';

const demoDetails: Record<string, { title: string; location: string; hours?: string }> = {
  u1: { title: 'Corte de agua en zonas comunes', location: 'Riego y vestuarios', hours: '09:00 – 11:00' },
  u2: { title: 'Revisión del ascensor del portal A', location: 'Portal A', hours: '10:00 – 12:00' },
  'demo2-u1': { title: 'Acceso temporal al jardín', location: 'Camino norte del jardín' },
  'demo2-u2': { title: 'Puerta del garaje en revisión', location: 'Garaje' },
};

export function alertContext(alert: Alert) {
  const candidate = demoDetails[alert.id];
  const example = candidate?.title === alert.title ? candidate : undefined;
  const schedule = example?.hours
    ? `${formatDate(offsetDay(1, new Date(alert.created)), { day: 'numeric', month: 'long' })} · ${example.hours}`
    : undefined;
  return { location: alert.location ?? example?.location, schedule: alert.schedule ?? schedule };
}
