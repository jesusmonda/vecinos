import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { users, visibleProperties, visibleScopes } from './access';
import type { Collection, Collections, DemoData, Notice, Role, Scope } from './model';
import { restoreSession, type Session } from './restore-session';
import { seedDemo } from './seed';

const storageKey = 'patio.demo.v1';
type Change = (data: DemoData) => DemoData | string;

const initial = (): Session => ({ data: seedDemo(), role: 'owner', scope: 'global' });
export function prependNotice(data: DemoData, notice: Notice): DemoData {
  return { ...data, notices: [notice, ...data.notices] };
}

export function updateEntry<K extends Collection>(
  data: DemoData, collection: K, id: string, patch: (entry: Collections[K][number]) => Collections[K][number],
): DemoData {
  const entries = data[collection] as Collections[K][number][];
  return { ...data, [collection]: entries.map(entry => entry.id === id ? patch(entry) : entry) };
}

export function appendEntry<K extends Collection>(data: DemoData, collection: K, entry: Collections[K][number]): DemoData {
  return { ...data, [collection]: [entry, ...data[collection]] };
}

function useSessionState() {
  const [session, setSession] = useState(initial);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');
  const current = useRef(session);
  const pendingWrite = useRef(Promise.resolve());
  const messageTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(storageKey).then(value => {
      if (!active || !value) return;
      const saved = restoreSession(value);
      if (!saved.data?.communities || !users[saved.role] || !saved.data.communities[saved.scope]) return;
      current.current = saved;
      setSession(saved);
    }).catch(() => undefined).finally(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
      if (messageTimer.current) clearTimeout(messageTimer.current);
    };
  }, []);

  const toast = useCallback((text: string) => {
    setMessage(text);
    if (messageTimer.current) clearTimeout(messageTimer.current);
    messageTimer.current = setTimeout(() => setMessage(''), 3500);
  }, []);

  const save = useCallback((next: Session) => {
    current.current = next;
    setSession(next);
    pendingWrite.current = pendingWrite.current.then(
      () => AsyncStorage.setItem(storageKey, JSON.stringify(next)),
    ).catch(() => toast('No se pudieron guardar los cambios en este dispositivo.'));
  }, [toast]);

  const change = useCallback((apply: Change, success?: string) => {
    const next = apply(current.current.data);
    if (typeof next === 'string') {
      toast(next);
      return false;
    }
    save({ ...current.current, data: next });
    if (success) toast(success);
    return true;
  }, [save, toast]);

  return {
    ...session, ready, message, toast, change,
    user: users[session.role],
    community: session.data.communities[session.scope],
    properties: visibleProperties(session.data, session.role, session.scope),
    setRole: (role: Role) => {
      const snapshot = current.current;
      const scope = visibleScopes(snapshot.data, role).includes(snapshot.scope) ? snapshot.scope : 'global';
      save({ ...snapshot, role, scope });
    },
    setScope: (scope: Scope) => save({ ...current.current, scope }),
    reset: () => { save(initial()); toast('Demo restablecida'); },
  };
}

const DemoContext = createContext<ReturnType<typeof useSessionState> | null>(null);

export function DemoProvider({ children }: PropsWithChildren) {
  const value = useSessionState();
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error('DemoProvider is required');
  return context;
}
