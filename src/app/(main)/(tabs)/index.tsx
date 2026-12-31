import { LinearGradient } from 'expo-linear-gradient';
import { Fragment } from 'react';
import { ImageBackground, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { inScope, isGlobal, visibleNotices } from '@/data/access';
import { menu } from '@/data/catalog';
import type { Feature } from '@/data/model';
import { useDemo } from '@/data/store';
import { dayKey, formatDate, isClosed } from '@/data/time';
import { go } from '@/components/navigation';
import { Page } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Button, Card, Empty, Icon, IconTile, Row, Rule, Section, T, type Tone } from '@/components/ui';
import { calendarCategories, incidentStatuses } from '@/data/labels';
import { calendarItems } from '@/data/calendar';

const tonesByFeature: Partial<Record<Feature, Tone>> = {
  alerts: 'red', circulars: 'green', meetings: 'purple', polls: 'purple', receipts: 'amber', incidents: 'amber',
};

function Hero({ wide }: { wide: boolean }) {
  const { community, scope } = useDemo();
  return <ImageBackground source={require('../../../../assets/patio.jpg')} resizeMode="cover" style={[styles.hero, wide && styles.heroWide]} imageStyle={styles.heroImage}>
    <LinearGradient colors={['rgba(16,42,30,0.87)', 'rgba(24,52,36,0.48)', 'rgba(24,52,36,0.05)']}
      locations={[0, 0.62, 1]} start={{ x: 0, y: 0.75 }} end={{ x: 1, y: 0.23 }} style={StyleSheet.absoluteFill} />
    <View style={styles.heroContent}>
      <View style={styles.heroTag}>
        <Icon name={isGlobal(scope) ? 'layers' : 'home'} size={13} tint="#DAEAD3" />
        <T variant="label" tint="#F0F6E9" style={{ letterSpacing: 0.65 }}>{community.subtitle.toUpperCase()}</T>
      </View>
      <T variant="heading" tint={color.white} style={{ fontSize: wide ? 34 : 27, lineHeight: wide ? 39 : 33, maxWidth: 330 }}>{community.name}</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name="map-pin" size={14} tint="#E4EDDF" />
        <T variant="small" tint="#F0F6E9">{community.address}</T>
      </View>
    </View>
  </ImageBackground>;
}

function NextEvent({ wide }: { wide: boolean }) {
  const { data, scope, role } = useDemo();
  const next = calendarItems(data, scope, role).find(item => new Date(item.date).getTime() >= Date.now());
  const date = next?.date ?? dayKey();
  return <View style={[styles.next, wide && { flex: 1 }]}>
    <View style={styles.nextTop}><Icon name="calendar" size={17} tint={color.green} /><T variant="label" tint={color.green}>PRÓXIMO EN AGENDA</T></View>
    <View style={styles.nextBody}>
      <View style={styles.dateTile}>
        <T variant="heading" tint={color.greenDark} style={{ fontSize: 28, lineHeight: 29 }}>{formatDate(date, { day: '2-digit' })}</T>
        <T variant="label" tint={color.green}>{formatDate(date, { month: 'short' }).replace('.', '').toUpperCase()}</T>
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <T variant="title">{next?.title ?? 'Agenda al día'}</T>
        {next && <T variant="small" tint={color.muted}>{formatDate(next.date, { hour: '2-digit', minute: '2-digit' })} · {calendarCategories[next.category]}</T>}
      </View>
    </View>
    <Pressable accessibilityRole="button" onPress={() => go('calendar')} style={styles.nextLink}>
      <T variant="small" tint={color.green}>Ver calendario</T><Icon name="arrow-right" size={15} tint={color.green} />
    </Pressable>
  </View>;
}

function Stats() {
  const { data, scope, role, properties } = useDemo();
  const { width } = useWindowDimensions();
  const circulars = inScope(data.circulars, scope).filter(item => !item.readers.includes(role)).length;
  const alerts = inScope(data.alerts, scope).length;
  const incidents = inScope(data.incidents, scope).filter(item => item.status !== 'resolved').length;
  const bookings = inScope(data.reservations, scope).filter(item => item.date >= dayKey() && properties.some(property => property.id === item.propertyId)).length;
  const polls = inScope(data.polls, scope).filter(item => !isClosed(item.end)).length;
  const stats: { label: string; detail: string; value: number; feature: Feature; tone: Tone }[] = [
    { label: 'Circulares', detail: 'Por confirmar', value: circulars, feature: 'circulars', tone: 'green' },
    { label: 'Avisos urgentes', detail: 'En la comunidad', value: alerts, feature: 'alerts', tone: 'red' },
    { label: 'Incidencias', detail: 'Abiertas o en curso', value: incidents, feature: 'incidents', tone: 'amber' },
    isGlobal(scope)
      ? { label: 'Reservas', detail: 'Próximas', value: bookings, feature: 'reservations', tone: 'purple' }
      : { label: 'Encuestas', detail: 'Votaciones abiertas', value: polls, feature: 'polls', tone: 'purple' },
  ];
  return <View style={styles.stats}>
    {stats.map(stat => <Pressable key={stat.feature} accessibilityRole="button" onPress={() => go(stat.feature)}
      style={({ pressed }) => [styles.stat, width < 720 && { flexBasis: '46%' }, pressed && { borderColor: '#AEC7AA' }]}>
      <View style={styles.statTop}>
        <IconTile icon={menu[stat.feature].icon} tone={stat.tone} size={39} />
        <Icon name="arrow-up-right" size={16} tint={color.subtle} />
      </View>
      <T variant="heading" style={{ fontSize: 28, lineHeight: 32 }}>{stat.value}</T>
      <View>
        <T variant="title" style={{ fontSize: 13 }}>{stat.label}</T>
        <T variant="small" tint={color.muted} style={{ fontSize: 11 }}>{stat.detail}</T>
      </View>
    </Pressable>)}
  </View>;
}

function Activity() {
  const { data, scope, role } = useDemo();
  const activity = [
    ...visibleNotices(data, role, scope),
    ...inScope(data.posts, scope).map(item => ({ id: item.id, title: item.title, text: `Publicación de ${item.author}`, at: item.created, feature: 'posts' as const, targetId: item.id, readBy: [role] })),
    ...inScope(data.incidents, scope).map(item => ({ id: item.id, title: item.title, text: `Incidencia · ${incidentStatuses[item.status]}`, at: item.history[0]?.at ?? item.created, feature: 'incidents' as const, targetId: item.id, readBy: [role] })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 4);
  return <Section title="Actividad reciente" action={<Button label="Ver notificaciones" variant="plain" icon="arrow-up-right" onPress={() => go('notifications')} style={{ minHeight: 26, paddingVertical: 0 }} />}>
    {activity.length ? <Card>
      {activity.map((item, index) => <Fragment key={item.id}>
        {index > 0 && <Rule />}
        <Row icon={menu[item.feature].icon} tone={tonesByFeature[item.feature]} title={item.title}
          detail={`${item.text} · ${formatDate(item.at, { day: 'numeric', month: 'short' })}`}
          end={item.feature === 'alerts' ? <Badge tone="red">Urgente</Badge> : undefined} onPress={() => go(item.feature, item.targetId)} />
      </Fragment>)}
    </Card> : <Empty title="Sin novedades" />}
  </Section>;
}

function Shortcuts() {
  const { scope } = useDemo();
  return <Section title="Accesos rápidos">
    <Card>
      <Row icon="search" title="Buscar matrícula" detail="Localiza un vehículo registrado" onPress={() => go('vehicles')} />
      <Rule />
      <Row icon="message-square" tone="blue" title="Escribir a administración" detail="Consulta privada por vivienda" onPress={() => go('private-chat')} />
      <Rule />
      <Row icon={isGlobal(scope) ? 'folder' : 'credit-card'} tone="purple" title={isGlobal(scope) ? 'Consultar documentos' : 'Consultar recibos'}
        detail={isGlobal(scope) ? 'Normas y documentación' : 'Histórico de cuotas y cargos'} onPress={() => go(isGlobal(scope) ? 'documents' : 'receipts')} />
    </Card>
    <Pressable accessibilityRole="button" onPress={() => go('assistant')} style={styles.ask}>
      <IconTile icon="zap" size={34} /><T variant="small" tint={color.greenDark} style={{ flex: 1 }}>Preguntar al asistente de Patio</T><Icon name="arrow-right" size={16} tint={color.green} />
    </Pressable>
  </Section>;
}

export default function HomePage() {
  const { user, role } = useDemo();
  const wide = useWindowDimensions().width >= 970;
  return <Page>
    <View style={styles.greeting}>
      <View style={{ gap: 5, flexShrink: 1 }}>
        <T variant="label" tint={color.green}>{formatDate(new Date(), { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}</T>
        <T variant={wide ? 'display' : 'heading'} accessibilityRole="header">Hola, {user.name.split(' ')[0]}</T>
        <T tint={color.muted}>{role === 'admin' ? 'Gestiona la actividad de tu comunidad.' : 'Esto es lo que está pasando en tu comunidad.'}</T>
      </View>
      {wide && <Button label={role === 'admin' ? 'Publicar circular' : 'Nueva incidencia'} icon="plus"
        onPress={() => go(role === 'admin' ? 'circulars' : 'incidents', 'new')} />}
    </View>
    <View style={[styles.featured, wide && { flexDirection: 'row' }]}><Hero wide={wide} /><NextEvent wide={wide} /></View>
    <Stats />
    <View style={[styles.lower, wide && { flexDirection: 'row' }]}>
      <View style={wide && { flex: 1.65, minWidth: 0 }}><Activity /></View>
      <View style={wide && { flex: 1, minWidth: 0 }}><Shortcuts /></View>
    </View>
  </Page>;
}

const styles = StyleSheet.create({
  greeting: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: 13 },
  featured: { gap: 14, minHeight: 215 },
  hero: { minHeight: 195, justifyContent: 'flex-end', borderRadius: 18, overflow: 'hidden', backgroundColor: color.greenDark },
  heroWide: { flex: 2.45, minHeight: 223 },
  heroImage: { borderRadius: 18 },
  heroContent: { padding: 23, gap: 10, alignItems: 'flex-start' },
  heroTag: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(244,251,238,0.16)', borderColor: 'rgba(255,255,255,0.22)', borderWidth: 1, borderRadius: 7, paddingVertical: 4, paddingHorizontal: 8 },
  next: { minWidth: 230, borderRadius: 17, padding: 17, backgroundColor: '#EDF2E6', borderColor: '#E1E9D9', borderWidth: 1, gap: 13, justifyContent: 'space-between' },
  nextTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nextBody: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  dateTile: { backgroundColor: color.white, width: 53, minHeight: 60, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingVertical: 5 },
  nextLink: { minHeight: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 6, borderTopWidth: 1, borderColor: '#D5E1CD' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  stat: { flexBasis: 0, flexGrow: 1, minHeight: 127, borderRadius: 15, paddingVertical: 12, paddingHorizontal: 14, gap: 4, backgroundColor: color.white, borderWidth: 1, borderColor: color.line },
  statTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  lower: { gap: 15 },
  ask: { padding: 9, borderRadius: 12, backgroundColor: '#EDF2E6', borderWidth: 1, borderColor: '#E1E9D9', flexDirection: 'row', alignItems: 'center', gap: 10 },
});
