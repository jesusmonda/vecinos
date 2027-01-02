import type { Incident, IncidentUpdate } from './model';
import { id, now } from './time';

export function incidentUpdate(status: Incident['status'], author: string, text: string, at = now()): IncidentUpdate {
  return { id: id(), status, author, text: text.trim(), at };
}

// Add the initial entry to each example timeline.
export function completeExampleHistory(incident: Incident): Incident {
  const opening: IncidentUpdate = {
    id: `${incident.id}-started`, status: 'in-progress', author: incident.author,
    text: incident.text, at: incident.created,
  };
  return { ...incident, history: [...incident.history, opening] };
}

// Older in-memory examples may still be present during Fast Refresh.
export function displayIncidentHistory(incident: Incident): IncidentUpdate[] {
  const history = incident.history.map((item, index) => ({
    ...item,
    status: item.status === 'resolved' || item.status === 'in-progress'
      ? item.status
      : (index === 0 && incident.status === 'resolved') || /estado actualizado a [«“"]?resuelta/i.test(item.text) ? 'resolved' as const : 'in-progress' as const,
  }));
  const hasOpening = history.some(item =>
    item.id === `${incident.id}-started` || (item.at === incident.created && item.status === 'in-progress')
  );
  if (!hasOpening) {
    history.push({
      id: `${incident.id}-started`, status: 'in-progress', author: incident.author,
      text: incident.text, at: incident.created,
    });
  }
  return history;
}

export function currentIncidentStatus(incident: Incident): Incident['status'] {
  return displayIncidentHistory(incident)[0]?.status ?? 'in-progress';
}
