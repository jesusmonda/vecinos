import { scopeFeatures } from './catalog';
import type { DemoData, Feature, Role, Scope } from './model';

export const ownerEmail = 'lucia@demo.patio';
export const users = {
  owner: { name: 'Lucía Martín', initials: 'LM', label: 'Propietaria' },
  admin: { name: 'Diego Ruiz', initials: 'DR', label: 'Administrador' },
};

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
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
  return data.notices.filter(notice => notice.scope === scope && (
    !notice.propertyId || properties.some(property => property.id === notice.propertyId)
  ));
}

export function visibleThreads(data: DemoData, role: Role, scope: Scope, privateChat: boolean) {
  const properties = visibleProperties(data, role, scope);
  return data.threads.filter(thread => thread.scope === scope && (
    privateChat
      ? properties.some(property => property.id === thread.propertyId)
      : !thread.propertyId
  ));
}

export function inScope<T extends { scope: Scope }>(entries: T[], scope: Scope) {
  return entries.filter(entry => entry.scope === scope);
}
