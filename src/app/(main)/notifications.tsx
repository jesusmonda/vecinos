import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { go } from '@/components/navigation';
import { Page } from '@/components/page';
import { color } from '@/components/theme';
import { Card, Empty, IconTile, T } from '@/components/ui';
import { visibleNotices } from '@/data/access';
import { menu } from '@/data/catalog';
import type { Feature, Notice } from '@/data/model';
import { useScreenState } from '@/data/use-screen-state';
import { relativeTime } from '@/data/time';

const noticeTypes: Partial<Record<Feature, string>> = {
  alerts: 'Aviso urgente', circulars: 'Circular', meetings: 'Junta', polls: 'Encuesta',
  calendar: 'Evento', incidents: 'Incidencia', reservations: 'Reserva', documents: 'Documento',
  receipts: 'Recibo', posts: 'Publicación', finances: 'Finanzas',
};

function noticeType(notice: Notice) {
  return noticeTypes[notice.feature] ?? (notice.propertyId ? 'Notificación privada' : menu[notice.feature].title);
}

export default function InboxPageScreen() {
  const { change, data, properties, role, scope } = useScreenState();
  const notices = visibleNotices(data, role, scope).sort((a, b) => b.at.localeCompare(a.at));
  function markRead(items: Notice[]) {
    const ids = new Set(items.map(item => item.id));
    if (!ids.size) return;
    change(state => ({
      ...state, notices: state.notices.map(item => ids.has(item.id) && !item.readBy.includes(role) ? { ...item, readBy: [...item.readBy, role] } : item),
    }));
  }
  function openNotice(notice: Notice) {
    markRead([notice]);
    if (notice.feature !== 'notifications' && notice.targetId) {
      go(notice.feature, notice.targetId, 'notifications');
    } else {
      router.push({ pathname: '/notification-detail', params: { target: notice.id } });
    }
  }
  return <Page>
    {notices.length ? <Card>
      {notices.map(item => {
        const unread = !item.readBy.includes(role);
        const time = relativeTime(item.at);
        const type = noticeType(item);
        return <Pressable key={item.id} accessibilityRole="button"
          accessibilityLabel={`${item.title}, ${type}, ${time}${unread ? ', sin leer' : ''}`}
          onPress={() => openNotice(item)} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
          <IconTile icon={item.propertyId ? 'lock' : menu[item.feature].icon} />
          <View style={styles.content}>
            <T variant="title">{item.title}</T>
            <T numberOfLines={2} tint={color.muted}>{item.text}</T>
            <T variant="small" tint={color.subtle}>
              {type}{item.propertyId ? ` · ${properties.find(property => property.id === item.propertyId)?.label ?? 'Privada'}` : ''}
            </T>
          </View>
          <View style={styles.trailing}>
            <T variant="small" tint={unread ? color.green : color.muted}>{time}</T>
            {unread && <View style={styles.dot} />}
          </View>
        </Pressable>;
      })}
    </Card> : <Empty title="Sin notificaciones en esta comunidad" icon="bell" />}
  </Page>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 15,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  content: { flex: 1, gap: 3 },
  trailing: { alignItems: 'flex-end', gap: 8, minWidth: 32 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.green },
  pressed: { opacity: 0.7 },
});
