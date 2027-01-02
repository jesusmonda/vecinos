import { scopeFeatures } from './catalog';
import type { DemoData, Feature, Property, Role, Scope, Thread } from './model';

export const ownerEmail = 'lucia@example.com';
export const administrationName = 'Administración';
export const users = {
  owner: { name: 'Lucía Martín', initials: 'LM', label: 'Propietaria' },
  admin: { name: administrationName, initials: 'A', label: 'Administración' },
};

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function unitLabel(label: string) {
  return label.replace(/^Bloque [^·]+ · /, '');
}

export function houseAuthor(author: string, properties: Property[], propertyId?: string) {
  const matches = properties.filter(property => normalizeEmail(property.owner) === normalizeEmail(author));
  const house = matches.find(property => property.id === propertyId) ?? matches[0];
  return unitLabel(house?.label ?? author);
}

export function isGlobal(scope: Scope) {
  return scope === 'global' || scope.startsWith('global-');
}

export function canAccess(feature: Feature, scope: Scope) {
  const restricted = isGlobal(scope) ? scopeFeatures.block : scopeFeatures.global;
  return !restricted.some(route => route === feature);
}

export function visibleProperties(data: DemoData, role: Role, scope: Scope) {
  return data.properties.filter(property => {
    const block = property.scope ?? 'block';
    const inScope = block === scope || data.communities[block]?.parent === scope;
    return inScope && (role === 'admin' || normalizeEmail(property.email) === ownerEmail);
  });
}

export function visibleScopes(data: DemoData, role: Role) {
  return (Object.keys(data.communities) as Scope[]).filter(scope =>
    role === 'admin' || scope === 'block' || scope === 'global' || visibleProperties(data, role, scope).length > 0
  );
}

export function visibleNotices(data: DemoData, role: Role, scope: Scope) {
  const properties = visibleProperties(data, role, scope);
  return data.notices.filter(notice => notice.feature !== 'private-chat' && notice.feature !== 'chats' &&
    notice.scope === scope && (
    !notice.propertyId || properties.some(property => property.id === notice.propertyId)
  ));
}

export function hasUnreadMessages(thread: Thread, role: Role) {
  const last = thread.messages.at(-1);
  if (!last || last.sender === users[role].name) return false;
  const readId = thread.readThrough?.[role];
  return !readId || last.id !== readId;
}

export function visibleThreads(data: DemoData, role: Role, scope: Scope, privateChat: boolean) {
  const properties = visibleProperties(data, role, scope);
  return data.threads.filter(thread => !thread.participants && thread.scope === scope && (
    privateChat
      ? properties.some(property => property.id === thread.propertyId)
      : !thread.propertyId
  ));
}

export const communityGroupName = 'Grupo de la comunidad';

export function residenceName(data: DemoData, scope: Scope) {
  const community = data.communities[scope];
  return (community.parent && data.communities[community.parent]?.name) || community.name;
}

export function communityThread(data: DemoData, scope: Scope) {
  const groups = data.threads.filter(thread => thread.scope === scope && !thread.propertyId && !thread.participants);
  return groups.find(thread => thread.title === communityGroupName || thread.id === 't1' || thread.id === 't2')
    ?? groups.find(thread => thread.title === `Vecinos de ${data.communities[scope]?.name}`)
    ?? groups[0];
}

export function inScope<T extends { scope: Scope }>(entries: T[], scope: Scope) {
  return entries.filter(entry => entry.scope === scope);
}
