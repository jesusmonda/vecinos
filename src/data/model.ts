import type { menu } from './catalog';
import type { documentCategories, eventCategories, incidentStatuses, movementCategories, postCategories, receiptStatuses, tenantStatuses } from './labels';

export type Role = 'owner' | 'admin';
export type Scope = 'global' | 'block' | `global-${string}` | `block-${string}`;
export type Feature = keyof typeof menu;
export type Collection = keyof Collections;

export type Attachment = {
  name: string;
  uri?: string;
  lines?: string[];
  image?: boolean;
};

export type Comment = { id: string; author: string; text: string; at: string };
export type IncidentStatus = keyof typeof incidentStatuses;
export type EventKind = keyof typeof eventCategories;

export type Entry = {
  id: string;
  scope: Scope;
  title: string;
  text: string;
  created: string;
  author: string;
  files?: Attachment[];
  comments?: Comment[];
};

export type Circular = Entry & { readers: string[] };
export type Alert = Entry & { location?: string; schedule?: string };
export type Meeting = Entry & {
  date: string;
  place: string;
  agenda: string;
  attendance: string[];
  pollIds?: string[];
  minutes?: Attachment[];
  conclusions?: string;
  finalized?: boolean;
};
export type Poll = Entry & {
  end: string;
  options: string[];
  counts: number[];
  voted: string[];
  anonymous: boolean;
  namedVotes?: Record<string, number>;
};
export type Post = Entry & { category: keyof typeof postCategories; date?: string; endDate?: string; attendance?: { propertyId: string; attending: boolean }[] };
export type IncidentUpdate = Comment & { status: IncidentStatus };

export type Incident = Entry & {
  place: string;
  status: IncidentStatus;
  history: IncidentUpdate[];
};
export type CalendarEntry = Entry & { date: string; category: EventKind };
export type CommunityDocument = Entry & { category: keyof typeof documentCategories };

export type Collections = {
  circulars: Circular[];
  alerts: Alert[];
  meetings: Meeting[];
  polls: Poll[];
  posts: Post[];
  incidents: Incident[];
  documents: CommunityDocument[];
  events: CalendarEntry[];
};

export type Community = { name: string; subtitle: string; address: string; parent?: Scope };
export type Property = { id: string; label: string; owner: string; email: string; scope?: Scope };
export type Tenant = { id: string; propertyId: string; name: string; email: string; state: keyof typeof tenantStatuses };
export type Vehicle = { id: string; propertyId: string; plate: string; spot: string };
export type Space = { id: string; name: string; detail: string; icon: string };
export type Reservation = { id: string; scope: Scope; spaceId: string; date: string; time: string; propertyId: string };
export type Movement = { id: string; scope: Scope; title: string; category: keyof typeof movementCategories; date: string; amount: number; reference?: string };
export type Receipt = {
  id: string; scope: Scope; propertyId: string; period: string; date: string;
  amount: number; status: keyof typeof receiptStatuses; reference: string;
};
export type Message = { id: string; sender: string; text: string; at: string };
export type Thread = { id: string; scope: Scope; title: string; propertyId?: string; participants?: string[]; icon: string; messages: Message[]; readThrough?: Partial<Record<Role, string>> };
export type Notice = {
  id: string; scope: Scope; title: string; text: string; at: string; feature: Feature;
  targetId?: string; propertyId?: string; readBy: string[];
};
export type Contact = { id: string; scope: Scope; name: string; role: string; phones: string[]; icon: string };
export type DemoData = Collections & {
  subscriptions?: Partial<Record<Scope, { cancelAt: string | null }>>;
  communities: Record<Scope, Community>;
  properties: Property[];
  tenants: Tenant[];
  vehicles: Vehicle[];
  reservations: Reservation[];
  movements: Movement[];
  receipts: Receipt[];
  threads: Thread[];
  notices: Notice[];
  contacts: Contact[];
};
