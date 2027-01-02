import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { inScope, canAccess } from './access';
import type { Collection, Collections } from './model';
import { scheduleNotice } from './notifications';
import { appendEntry, prependNotice } from '@/data/entries';
import { type ScreenState } from '@/data/use-screen-state';
import { id } from './time';

export function useEntries<K extends Collection>(collection: K, { data, scope, role, change }: Pick<ScreenState, 'data' | 'scope' | 'role' | 'change'>) {
  const { target } = useLocalSearchParams<{ target?: string }>();
  const [creating, setCreating] = useState(false);
  const entries = inScope(data[collection] as Collections[K][number][], scope)
    .sort((a, b) => b.created.localeCompare(a.created));
  const selected = entries.find(entry => entry.id === target);
  const canCreate = (collection === 'events' || canAccess(collection, scope)) &&
    (role === 'admin' || collection === 'posts' || collection === 'incidents');

  function close() {
    setCreating(false);
    if (target === 'new') router.setParams({ target: '' });
  }

  function publish(entry: Collections[K][number], notice?: { text: string; mobile?: boolean }) {
    if (!canCreate) return;
    const saved = change(current => {
      const updated = appendEntry(current, collection, entry);
      if (!notice || collection === 'events') return updated;
      return prependNotice(updated, {
        id: id(), scope, title: entry.title, text: notice.text, at: entry.created,
        feature: collection, targetId: entry.id, readBy: ['admin'],
      });
    }, collection === 'incidents' ? 'Incidencia registrada' : 'Publicación guardada');
    if (!saved) return;
    if (notice?.mobile) void scheduleNotice(entry.title, entry.text);
    setCreating(false);
    if (collection === 'events') {
      router.setParams({ target: entry.id });
    } else {
      router.setParams({ target: entry.id, inline: '1' });
    }
  }

  return { entries, selected, canCreate, creating: canCreate && (creating || target === 'new'), open: () => setCreating(true), close, publish };
}
