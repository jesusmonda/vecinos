import { inScope, isGlobal, visibleProperties } from './access';
import { spaces } from './catalog';
import type { calendarCategories } from './labels';
import type { DemoData, Feature, Role, Scope } from './model';
import { atDay } from './time';

export type CalendarItem = { id: string; date: string; title: string; category: keyof typeof calendarCategories; feature: Feature; text?: string };

export function calendarItems(data: DemoData, scope: Scope, role: Role): CalendarItem[] {
  const items = inScope(data.events, scope).map<CalendarItem>(({ id, date, title, category, text }) => ({
    id, date, title, category, text, feature: 'calendar',
  }));
  for (const { id, date, title } of inScope(data.posts, scope)) {
    if (date) items.push({ id, date, title, category: 'community-event', feature: 'posts' });
  }

  if (isGlobal(scope)) {
    const propertyIds = new Set(visibleProperties(data, role, scope).map(property => property.id));
    for (const entry of inScope(data.reservations, scope)) {
      if (!propertyIds.has(entry.propertyId)) continue;
      items.push({
        id: entry.id, date: atDay(entry.date, entry.time).toISOString(),
        title: spaces.find(space => space.id === entry.spaceId)?.name ?? 'Instalación',
        category: 'reservation', feature: 'reservations',
      });
    }
  } else {
    items.push(
      ...inScope(data.meetings, scope).map<CalendarItem>(({ id, date, title }) => ({
        id, date, title, category: 'meeting', feature: 'meetings',
      })),
      ...inScope(data.polls, scope).map<CalendarItem>(({ id, end, title }) => ({
        id, date: end, title, category: 'poll-deadline', feature: 'polls',
      })),
    );
  }
  return items.sort((a, b) => a.date.localeCompare(b.date));
}
