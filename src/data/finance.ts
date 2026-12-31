import type { DemoData, Movement, Scope } from './model';
import { dayKey } from './time';

const openingBalances: Partial<Record<Scope, number>> = { global: 18450, block: 5200 };

export function finances(data: DemoData, scope: Scope) {
  const movements = data.movements.filter(item => item.scope === scope);
  const cents = (items: Movement[]) => items.reduce((sum, item) => sum + Math.round(item.amount * 100), 0);
  const income = cents(movements.filter(item => item.amount > 0)) / 100;
  const expenses = -cents(movements.filter(item => item.amount < 0)) / 100;
  const opening = openingBalances[scope] ?? 0;
  return { movements, income, expenses, opening, balance: (Math.round(opening * 100) + cents(movements)) / 100 };
}

export const bankSample = [
  { bankId: 'DEMO-EXT-1001', receipt: 'RC-A2B-031', amount: 72.5 },
  { bankId: 'DEMO-EXT-1002', receipt: 'RC-A3A-031', amount: -68 },
] as const;

export function reconcileSample(data: DemoData, scope: Scope): DemoData | string {
  if (scope !== 'block') return 'El extracto de ejemplo corresponde al Bloque A.';
  const movements = [...data.movements];
  const receipts = [...data.receipts];
  let imported = 0;
  for (const transaction of bankSample) {
    if (movements.some(movement => movement.reference === transaction.bankId)) continue;
    const index = receipts.findIndex(receipt =>
      receipt.scope === scope && receipt.reference === transaction.receipt &&
      Math.round(receipt.amount * 100) === Math.abs(Math.round(transaction.amount * 100)) &&
      receipt.status === (transaction.amount > 0 ? 'pending' : 'paid')
    );
    if (index < 0) continue;
    const credit = transaction.amount > 0;
    receipts[index] = { ...receipts[index], status: credit ? 'paid' : 'returned' };
    movements.push({
      id: transaction.bankId, reference: transaction.bankId, scope, date: dayKey(),
      title: credit ? 'Cuota conciliada' : 'Devolución de cuota',
      category: credit ? 'fees' : 'refunds', amount: transaction.amount,
    });
    imported += 1;
  }
  return imported ? { ...data, receipts, movements } : 'El extracto ya está conciliado o no tiene coincidencias nuevas.';
}
