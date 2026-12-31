import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Attachments, Select, Sheet } from '@/components/forms';
import { go } from '@/components/navigation';
import { Page, PageTitle } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Button, Card, Empty, Row, T } from '@/components/ui';
import { receiptStatuses } from '@/data/labels';
import { useDemo } from '@/data/store';
import { formatDate, formatMoney } from '@/data/time';

export default function ReceiptsPage() {
  const { target } = useLocalSearchParams<{ target?: string }>();
  return <ReceiptsContent key={target} target={target} />;
}

function ReceiptsContent({ target }: { target?: string }) {
  const { data, scope, community, role, properties } = useDemo();
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState(target);
  const receipts = data.receipts.filter(item => item.scope === scope && properties.some(property => property.id === item.propertyId));
  const receipt = receipts.find(item => item.id === selected);
  const property = properties.find(item => item.id === receipt?.propertyId);
  const items = receipts.filter(item => !filter || item.propertyId === filter).sort((a, b) => b.date.localeCompare(a.date));
  return <Page>
    <PageTitle feature='receipts' action={role === 'admin' && <Button label="Ver conciliación" variant="outline" icon="refresh-cw" onPress={() => go('finances')} />} />
    {!!properties.length && <Select label="Filtrar por vivienda" value={filter} onChange={setFilter}
      options={[{ value: '', label: 'Todas' }, ...properties.map(item => ({ value: item.id, label: item.label }))]} />}
    {items.length ? <Card>
      {items.map(item => <Row key={item.id} icon="credit-card" tone="blue" title={`${item.period} · ${formatMoney(item.amount)}`}
        detail={`${properties.find(property => property.id === item.propertyId)?.label ?? ''} · ${formatDate(item.date)}`}
        end={<Badge tone={item.status === 'paid' ? 'green' : item.status === 'returned' ? 'red' : 'amber'}>{receiptStatuses[item.status]}</Badge>}
        onPress={() => setSelected(item.id)} />)}
    </Card> : <Empty title="Sin recibos para esta vivienda" icon="credit-card" />}
    {receipt && <Sheet title={receipt.period} close={() => setSelected(undefined)}>
      <T variant="heading">{formatMoney(receipt.amount)}</T>
      <Badge tone={receipt.status === 'paid' ? 'green' : 'amber'}>{receiptStatuses[receipt.status]}</Badge>
      <T tint={color.muted}>{property?.label} · {formatDate(receipt.date)} · {receipt.reference}</T>
      <Attachments files={[{ name: `${receipt.reference}.pdf`, lines: [
        receipt.status === 'paid' ? 'Justificante de cuota' : 'Ficha de cuota', community.name,
        `Vivienda: ${property?.label ?? ''}`, `Beneficiario: ${property?.owner ?? ''}`, `Referencia: ${receipt.reference}`,
        `Periodo: ${receipt.period}`, `Importe: ${formatMoney(receipt.amount)}`,
        `Estado: ${receiptStatuses[receipt.status]}`, 'Documento de demostración',
      ] }]} />
      {role === 'admin'
        ? <Button label="Notificar a esta vivienda" icon="bell" onPress={() => go('notifications', receipt.propertyId)} />
        : <Button label="Consultar con administración" icon="message-circle" variant="outline" onPress={() => go('private-chat')} />}
    </Sheet>}
  </Page>;
}
