import { houseAuthor } from '@/data/access';
import { LinearGradient } from 'expo-linear-gradient';
import { ImageBackground, Pressable, StyleSheet, View } from 'react-native';
import { inScope, isGlobal, visibleNotices } from '@/data/access';
import { calendarItems } from '@/data/calendar';
import { menu } from '@/data/catalog';
import type { Feature } from '@/data/model';
import { useDemo } from '@/data/demo-context';
import type { ScreenState } from '@/data/use-screen-state';
import { dayKey, formatDate, isClosed, relativeTime } from '@/data/time';
import { calendarCategories, incidentStatuses } from '@/data/labels';
import { go } from '@/components/navigation';
import { Page } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Card, Empty, Icon, Row, Section, T, tones, type Tone } from '@/components/ui';

const tonesByFeature: Partial<Record<Feature, Tone>> = {
  alerts: 'red', circulars: 'green', meetings: 'purple', polls: 'purple', receipts: 'amber', incidents: 'amber',
};

function CommunityHero({ community, scope }: Pick<ScreenState, 'community' | 'scope'>) {
  return <ImageBackground source={require('../../../../../assets/patio.jpg')} resizeMode="cover" style={styles.hero} imageStyle={styles.heroImage}>
    <LinearGradient colors={['rgba(15,35,27,0.12)', 'rgba(15,35,27,0.85)']} style={StyleSheet.absoluteFill} />
    <View style={styles.heroContent}>
      <View style={styles.heroTag}>
        <Icon name={isGlobal(scope) ? 'layers' : 'home'} size={14} tint={color.white} />
        <T variant="small" tint={color.white}>{community.subtitle}</T>
      </View>
      <T variant="heading" tint={color.white}>{community.name}</T>
      <View style={styles.inline}>
        <Icon name="map-pin" size={15} tint={color.white} />
        <T variant="small" tint={color.white} style={{ flex: 1 }}>{community.address}</T>
      </View>
    </View>
  </ImageBackground>;
}

function NextEvent({ data, role, scope }: Pick<ScreenState, 'data' | 'role' | 'scope'>) {
  const next = calendarItems(data, scope, role).find(item => new Date(item.date).getTime() >= Date.now());
  return <Pressable accessibilityRole="button" onPress={() => go('calendar')} style={({ pressed }) => [pressed && styles.pressed]}>
    <Card style={styles.eventCard}>
      <View style={styles.dateTile}>
        <T variant="section" tint={color.green}>{formatDate(next?.date ?? dayKey(), { day: '2-digit' })}</T>
        <T variant="label" tint={color.green}>{formatDate(next?.date ?? dayKey(), { month: 'short' }).replace('.', '').toUpperCase()}</T>
      </View>
      <View style={styles.eventText}>
        <T variant="label" tint={color.green}>PRÓXIMO EVENTO</T>
        <T variant="title">{next?.title ?? 'Agenda al día'}</T>
        <T variant="small" tint={color.muted}>{next ? `${formatDate(next.date, { hour: '2-digit', minute: '2-digit' })} · ${calendarCategories[next.category]}` : 'Consulta el calendario'}</T>
      </View>
      <Icon name="chevron-right" tint={color.muted} size={19} />
    </Card>
  </Pressable>;
}

function Overview({ data, properties, role, scope }: Pick<ScreenState, 'data' | 'properties' | 'role' | 'scope'>) {
  const global = isGlobal(scope);
  const items: { feature: Feature; value: number; tone: Tone }[] = [
    { feature: 'circulars', value: inScope(data.circulars, scope).filter(item => !item.readers.includes(role)).length, tone: 'green' },
    { feature: 'alerts', value: inScope(data.alerts, scope).length, tone: 'red' },
    { feature: 'incidents', value: inScope(data.incidents, scope).filter(item => item.status !== 'resolved').length, tone: 'amber' },
    global
      ? { feature: 'reservations', value: inScope(data.reservations, scope).filter(item => item.date >= dayKey() && properties.some(property => property.id === item.propertyId)).length, tone: 'purple' }
      : { feature: 'polls', value: inScope(data.polls, scope).filter(item => !isClosed(item.end)).length, tone: 'purple' },
  ];
  return <Section title="Tu comunidad">
    <View style={styles.grid}>
      {items.map(({ feature, value, tone }) => <Pressable key={feature} accessibilityRole="button" onPress={() => go(feature)}
        style={({ pressed }) => [styles.stat, { backgroundColor: tones[tone][0] }, pressed && styles.pressed]}>
        <View style={styles.statTop}>
          <Icon name={menu[feature].icon} size={21} tint={tones[tone][1]} />
          <Icon name="arrow-up-right" size={16} tint={tones[tone][1]} />
        </View>
        <T variant="heading">{value}</T>
        <T variant="small" tint={color.muted}>{menu[feature].title}</T>
      </Pressable>)}
    </View>
  </Section>;
}

function Activity({ data, role, scope }: Pick<ScreenState, 'data' | 'role' | 'scope'>) {
  const activity = [
    ...visibleNotices(data, role, scope),
    ...inScope(data.posts, scope).map(item => ({ id: item.id, title: item.title, text: `Publicación de ${houseAuthor(item.author, data.properties)}`, at: item.created, feature: 'posts' as const, targetId: item.id })),
    ...inScope(data.incidents, scope).map(item => ({ id: item.id, title: item.title, text: `Incidencia · ${incidentStatuses[item.status]}`, at: item.history[0]?.at ?? item.created, feature: 'incidents' as const, targetId: item.id })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 4);
  return <Section title="Actividad reciente">
    {activity.length ? <Card>
      {activity.map(item => <Row key={item.id} icon={menu[item.feature].icon} tone={tonesByFeature[item.feature]} title={item.title}
          detail={`${item.text} · ${relativeTime(item.at)}`}
          end={item.feature === 'alerts' ? <Badge tone="red">Urgente</Badge> : undefined} onPress={() => go(item.feature, item.targetId)} />
      )}
    </Card> : <Empty title="Sin novedades" />}
  </Section>;
}

export default function HomePageScreen() {
  const { community, data, properties, role, scope } = useDemo();
  return <Page>
    <CommunityHero community={community} scope={scope} />
    <NextEvent data={data} role={role} scope={scope} />
    <Overview data={data} properties={properties} role={role} scope={scope} />
    <Activity data={data} role={role} scope={scope} />
  </Page>;
}

const styles = StyleSheet.create({
  hero: { minHeight: 208, justifyContent: 'flex-end', borderRadius: 22, overflow: 'hidden', backgroundColor: color.greenDark },
  heroImage: { borderRadius: 22 },
  heroContent: { padding: 20, gap: 8 },
  heroTag: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: 'rgba(0,0,0,0.28)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eventCard: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  dateTile: { minWidth: 52, minHeight: 56, borderRadius: 12, backgroundColor: color.mint, alignItems: 'center', justifyContent: 'center' },
  eventText: { flex: 1, gap: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  stat: { flexBasis: '46%', flexGrow: 1, minHeight: 112, padding: 15, gap: 4, borderRadius: 16 },
  statTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  pressed: { opacity: 0.75 },
  assistant: { padding: 13, borderRadius: 17, backgroundColor: color.mint, flexDirection: 'row', alignItems: 'center', gap: 10 },
});
