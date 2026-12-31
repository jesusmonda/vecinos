import { useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { Select, Sheet, options } from '@/components/forms';
import { Page, PageTitle } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Button, Card, Empty, IconTile, Row, Section, T, type Tone } from '@/components/ui';
import { bankSample, finances, reconcileSample } from '@/data/finance';
import { movementCategories } from '@/data/labels';
import { useDemo } from '@/data/store';
import { formatDate, formatMoney } from '@/data/time';

function Reconcile({ close }: { close: () => void }) {
  const { change, scope, data } = useDemo();
  const newRows = bankSample.filter(item => !data.movements.some(movement => movement.reference === item.bankId));
  return <Sheet title="Conciliar extracto de ejemplo" close={close}>
    <T tint={color.muted}>Cada apunte se vincula a un recibo por referencia e importe. La conciliación actualiza su estado y el saldo comunitario.</T>
    <Card>{bankSample.map(item => <Row key={item.bankId} icon="credit-card" title={item.receipt}
      detail={`${item.amount > 0 ? 'Cobro' : 'Devolución'} · ${formatMoney(item.amount)}`}
      end={<Badge tone={newRows.includes(item) ? 'amber' : 'green'}>{newRows.includes(item) ? 'Por conciliar' : 'Conciliado'}</Badge>} />)}</Card>
    <Button label="Conciliar extracto" icon="check-circle" disabled={!newRows.length} onPress={() => {
      if (change(current => reconcileSample(current, scope), 'Extracto conciliado y recibos actualizados')) close();
    }} />
  </Sheet>;
}

const movementFilters = { all: 'Todos', income: 'Ingresos', expenses: 'Gastos' };

export default function FinancePage() {
  const { data, scope, role } = useDemo();
  const [filter, setFilter] = useState<keyof typeof movementFilters>('all');
  const [reconcile, setReconcile] = useState(false);
  const wide = useWindowDimensions().width >= 700;
  const { balance, income, expenses, movements, opening } = finances(data, scope);
  const totals: { title: string; sum: number; icon: string; tone: Tone }[] = [
    { title: 'Saldo actual', sum: balance, icon: 'briefcase', tone: 'green' },
    { title: 'Ingresos', sum: income, icon: 'arrow-down-left', tone: 'blue' },
    { title: 'Gastos y devoluciones', sum: expenses || 0, icon: 'arrow-up-right', tone: 'amber' },
  ];
  const filtered = movements.filter(item => filter === 'all' || (filter === 'income' ? item.amount > 0 : item.amount < 0));
  const expensesByCategory = new Map<keyof typeof movementCategories, number>();
  for (const { category, amount } of movements) {
    if (amount < 0) expensesByCategory.set(category, (expensesByCategory.get(category) ?? 0) - amount);
  }
  const categories = [...expensesByCategory].sort((a, b) => b[1] - a[1]);

  return <Page>
    <PageTitle feature='finances' action={role === 'admin' && scope === 'block' &&
      <Button label="Simular conciliación" icon="refresh-cw" onPress={() => setReconcile(true)} />} />
    <View style={{ flexDirection: wide ? 'row' : 'column', gap: 9 }}>
      {totals.map(item => <Card key={item.title} style={{ flex: 1, padding: 14, gap: 5 }}>
        <IconTile icon={item.icon} tone={item.tone} />
        <T variant="small" tint={color.muted}>{item.title}</T>
        <T variant="heading">{formatMoney(item.sum)}</T>
      </Card>)}
    </View>
    <T variant="small" tint={color.muted}>Saldo inicial de la muestra · {formatMoney(opening)}. Datos ficticios de la comunidad.</T>
    <Section title="Movimientos" action={<Select label="Tipo" value={filter} onChange={setFilter} options={options(movementFilters)} />}>
      {filtered.length ? <Card>{[...filtered].sort((a, b) => b.date.localeCompare(a.date)).map(item =>
        <Row key={item.id} icon={item.amount > 0 ? 'arrow-down-left' : 'arrow-up-right'} tone={item.amount > 0 ? 'green' : 'amber'}
          title={item.title} detail={`${formatDate(item.date)} · ${movementCategories[item.category]}`}
          end={<T variant="title" tint={item.amount > 0 ? color.green : color.text}>{item.amount > 0 ? '+' : ''}{formatMoney(item.amount)}</T>} />
      )}</Card> : <Empty title="Sin movimientos para este filtro" icon="credit-card" />}
    </Section>
    {categories.length > 0 && <Section title="Gasto por categoría"><Card style={{ padding: 14, gap: 10 }}>
      {categories.map(([category, total]) => <View key={category} style={{ gap: 5 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 9 }}>
          <T variant="title">{movementCategories[category]}</T><T variant="small" tint={color.muted}>{formatMoney(total)}</T>
        </View>
        <View style={{ height: 7, borderRadius: 4, backgroundColor: color.mint }}>
          <View style={{ height: 7, borderRadius: 4, backgroundColor: '#739A6C', width: `${expenses ? total / expenses * 100 : 0}%` }} />
        </View>
      </View>)}
    </Card></Section>}
    {reconcile && <Reconcile close={() => setReconcile(false)} />}
  </Page>;
}
