import { useState } from 'react';
import { Select, Sheet, options } from '@/components/forms';
import { Page, PageTitle } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Button, Card, Empty, Row, Section, T } from '@/components/ui';
import { bankSample, finances, reconcileSample } from '@/data/finance';
import { movementCategories } from '@/data/labels';
import { useScreenState, type ScreenState } from '@/data/use-screen-state';
import { relativeTime, formatMoney } from '@/data/time';

function Reconcile({ close, change, data, scope }: { close: () => void; } & Pick<ScreenState, 'change' | 'data' | 'scope'>) {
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

export default function FinancePageScreen() {
  const { change, data, role, scope } = useScreenState();
  const [filter, setFilter] = useState<keyof typeof movementFilters>('all');
  const [reconcile, setReconcile] = useState(false);
  const { balance, movements } = finances(data, scope);
  const filtered = movements.filter(item => filter === 'all' || (filter === 'income' ? item.amount > 0 : item.amount < 0));
  return <Page>
    <PageTitle action={role === 'admin' && scope === 'block' &&
      <Button label="Simular conciliación" icon="refresh-cw" onPress={() => setReconcile(true)} />} />
    <Card style={{ padding: 14, gap: 5 }}>
      <T variant="small" tint={color.muted}>Saldo actual</T>
      <T variant="heading">{formatMoney(balance)}</T>
    </Card>
    <Section title="Movimientos" action={<Select label="Tipo" value={filter} onChange={setFilter} options={options(movementFilters)} />}>
      {filtered.length ? <Card>{[...filtered].sort((a, b) => b.date.localeCompare(a.date)).map(item =>
        <Row key={item.id} icon={item.amount > 0 ? 'arrow-down-left' : 'arrow-up-right'} tone={item.amount > 0 ? 'green' : 'amber'}
          title={item.title} detail={`${relativeTime(item.date)} · ${movementCategories[item.category]}`}
          end={<T variant="title" tint={item.amount > 0 ? color.green : color.text}>{item.amount > 0 ? '+' : ''}{formatMoney(item.amount)}</T>} />
      )}</Card> : <Empty title="Sin movimientos para este filtro" icon="credit-card" />}
    </Section>
    {reconcile && <Reconcile change={change} data={data} scope={scope} close={() => setReconcile(false)} />}
  </Page>;
}
