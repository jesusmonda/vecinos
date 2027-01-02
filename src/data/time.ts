export function dayKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function atDay(date: string, time = '12:00') {
  return new Date(`${date.slice(0, 10)}T${time}:00`);
}

export function offsetDay(offset: number, from = new Date()) {
  const date = new Date(from);
  date.setDate(date.getDate() + offset);
  return dayKey(date);
}

export function formatDate(date: string | Date, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) {
  const parsed = typeof date === 'string' && date.length === 10 ? atDay(date) : new Date(date);
  return new Intl.DateTimeFormat('es-ES', options).format(parsed);
}

export function formatMoney(amount: number) {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount);
}

export function dateTime(date: string) {
  return formatDate(date, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function relativeTime(value: string | Date, now = Date.now()) {
  const date = typeof value === 'string' && value.length === 10 ? atDay(value, '00:00') : new Date(value);
  const elapsed = now - date.getTime();
  if (!Number.isFinite(elapsed)) return '';
  const minutes = Math.floor(Math.abs(elapsed) / 60_000);
  if (minutes < 1) return 'Ahora';
  const amount = minutes < 60 ? minutes : minutes < 1440 ? Math.floor(minutes / 60)
    : minutes < 525600 ? Math.floor(minutes / 1440) : Math.floor(minutes / 525600);
  const unit = minutes < 60 ? 'm' : minutes < 1440 ? 'h' : minutes < 525600 ? 'd' : 'a';
  return elapsed < 0 ? `en ${amount}${unit}` : `${amount}${unit}`;
}

export function id() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function now() {
  return new Date().toISOString();
}

export function isClosed(end: string, at = Date.now()) {
  return new Date(end).getTime() <= at;
}

export function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
}
