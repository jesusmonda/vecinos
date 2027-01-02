import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { unitLabel, users, visibleProperties, visibleScopes } from './access';
import type { DemoData, Entry, Role, Scope } from './model';
import { seedDemo } from './seed';
import { completeExampleHistory } from './incident-history';
import { addChatExamples, addDemoExamples, addHousingConversation } from './seed-extra';
import { addReadNoticeExamples, addYearExamples } from './seed-year';

type Session = { data: DemoData; role: Role; scope: Scope };
type Change = (data: DemoData) => DemoData | string;
const initial = (): Session => {
  const data = addReadNoticeExamples(addYearExamples(addChatExamples(addHousingConversation(addDemoExamples(seedDemo())))));
  function withHouseAuthor<T extends Entry>(entry: T): T {
    const house = visibleProperties(data, 'admin', entry.scope).find(property => property.owner === entry.author)
      ?? data.properties.find(property => property.owner === entry.author);
    return house ? { ...entry, author: unitLabel(house.label) } : entry;
  }
  const posts = data.posts.map(withHouseAuthor).map(post => {
    if (post.category !== 'event') return post;
    const houses = visibleProperties(data, 'admin', post.scope);
    return {
      ...post,
      endDate: post.endDate ?? (post.date ? new Date(new Date(post.date).getTime() + 90 * 60 * 1000).toISOString() : undefined),
      attendance: post.attendance ?? houses.slice(0, 3).map((house, index) => ({ propertyId: house.id, attending: index !== 2 })),
    };
  });
  return { data: {
    ...data, posts,
    events: data.events.map(withHouseAuthor),
    incidents: data.incidents.map(withHouseAuthor).map(completeExampleHistory),
    circulars: data.circulars.map(withHouseAuthor),
    alerts: data.alerts.map(withHouseAuthor),
    meetings: data.meetings.map(withHouseAuthor),
    polls: data.polls.map(withHouseAuthor),
    documents: data.documents.map(withHouseAuthor),
  }, role: 'owner', scope: 'global' };
};

function useSessionState() {
  const [session, setSession] = useState(initial);
  const [message, setMessage] = useState('');
  const current = useRef(session);
  const messageTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (messageTimer.current) clearTimeout(messageTimer.current);
  }, []);

  const toast = useCallback((text: string) => {
    setMessage(text);
    if (messageTimer.current) clearTimeout(messageTimer.current);
    messageTimer.current = setTimeout(() => setMessage(''), 3500);
  }, []);

  const save = useCallback((next: Session) => {
    current.current = next;
    setSession(next);
  }, []);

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
    ...session, message, toast, change,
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
