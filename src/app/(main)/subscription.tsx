import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Sheet } from '@/components/forms';
import { Page } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Button, Card, IconTile, Row, Rule, Section, T } from '@/components/ui';
import { useScreenState } from '@/data/use-screen-state';
import { formatDate, formatMoney } from '@/data/time';

const monthlyPrice = 29;

function billingDate(monthOffset: number) {
  const today = new Date();
  return new Date(today.getFullYear(), today.getMonth() + monthOffset, 1, 12);
}

export default function SubscriptionPageScreen() {
  const { change, community, data, role, scope } = useScreenState();
  const [management, setManagement] = useState<'manage' | 'cancel' | null>(null);
  const [invoice, setInvoice] = useState<Date | null>(null);
  const cancelAt = data.subscriptions?.[scope]?.cancelAt;
  const cancelling = !!cancelAt;
  const ended = !!cancelAt && new Date(cancelAt).getTime() <= Date.now();
  const renewal = formatDate(cancelAt ?? billingDate(1), { day: 'numeric', month: 'long', year: 'numeric' });

  function setCancellation(cancelAtPeriodEnd: boolean) {
    change(current => ({
      ...current,
      subscriptions: { ...current.subscriptions, [scope]: { cancelAt: cancelAtPeriodEnd ? billingDate(1).toISOString() : null } },
    }), cancelAtPeriodEnd ? 'Cancelación programada' : 'Renovación reactivada');
    setManagement(null);
  }
  if (role !== 'admin') return <>{null}</>;

  return <Page>
    <Card style={styles.plan}>
      <View style={styles.planTop}>
        <IconTile icon="credit-card" size={48} />
        <Badge tone={ended ? 'neutral' : cancelling ? 'amber' : 'green'}>{ended ? 'Cancelada' : cancelling ? 'Cancelación programada' : 'Activa'}</Badge>
      </View>
      <View style={{ gap: 3 }}>
        <T variant="label" tint={color.green}>PLAN DE LA COMUNIDAD</T>
        <T variant="section">{community.name}</T>
      </View>
      <Rule />
      <View style={styles.price}>
        <T variant="heading">{formatMoney(monthlyPrice)}</T>
        <T tint={color.muted}> / mes</T>
      </View>
      <T variant="small" tint={color.muted}>{ended ? 'Cancelada el' : cancelling ? 'Acceso hasta' : 'Próxima renovación'} · {renewal}</T>
      <Button label="Gestionar suscripción" icon="arrow-up-right" onPress={() => setManagement('manage')} />
    </Card>
    <Section title="Historial de facturación">
      <Card>
        {[0, -1, -2].map((offset, index) => {
          const date = billingDate(offset);
          return <View key={offset}>
            {index > 0 && <Rule />}
            <Row icon="file-text" title={formatDate(date, { month: 'long', year: 'numeric' })}
              detail={formatMoney(monthlyPrice)} end={<Badge>Pagada</Badge>} onPress={() => setInvoice(date)} />
          </View>;
        })}
      </Card>
    </Section>
    {management === 'manage' && <Sheet title="Gestionar suscripción" close={() => setManagement(null)}>
      <IconTile icon="credit-card" size={48} />
      <T variant="title">{community.name}</T>
      <T tint={color.muted}>{ended ? `La suscripción terminó el ${renewal}.` : cancelling ? `La cancelación está programada para el ${renewal}. Puedes reactivar la renovación antes de esa fecha.` : `La suscripción se renueva mensualmente. Próxima renovación · ${renewal}.`}</T>
      {cancelling
        ? <Button label={ended ? 'Reactivar suscripción' : 'Reactivar renovación'} icon="refresh-cw" onPress={() => setCancellation(false)} />
        : <Button label="Cancelar suscripción" variant="danger" onPress={() => setManagement('cancel')} />}
    </Sheet>}
    {management === 'cancel' && <Sheet title="Cancelar suscripción" close={() => setManagement(null)}>
      <IconTile icon="alert-triangle" tone="amber" size={48} />
      <T variant="title">{community.name}</T>
      <T>La comunidad conservará el acceso hasta el {renewal}. Después no se renovará la suscripción.</T>
      <Button label="Confirmar cancelación" variant="danger" onPress={() => setCancellation(true)} />
    </Sheet>}
    {invoice && <Sheet title="Detalle de factura" close={() => setInvoice(null)}>
      <T variant="title">{community.name}</T>
      <T tint={color.muted}>Suscripción mensual · {formatDate(invoice, { month: 'long', year: 'numeric' })}</T>
      <T variant="heading">{formatMoney(monthlyPrice)}</T>
      <Badge>Pagada</Badge>
    </Sheet>}
  </Page>;
}

const styles = StyleSheet.create({
  plan: { padding: 20, gap: 13 },
  planTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  price: { flexDirection: 'row', alignItems: 'baseline' },
});
