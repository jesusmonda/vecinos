import { useLocalSearchParams } from 'expo-router';
import { Page, PageTitle } from '@/components/page';
import { color } from '@/components/theme';
import { Empty, T } from '@/components/ui';
import { visibleNotices } from '@/data/access';
import { useDemo } from '@/data/demo-context';
import { relativeTime } from '@/data/time';

export default function NotificationDetailScreen() {
  const { data, role, scope } = useDemo();
  const { target } = useLocalSearchParams<{ target?: string }>();
  const notice = visibleNotices(data, role, scope).find(item => item.id === target);
  return <Page>
    {notice ? <>
      <PageTitle title={notice.title} detail={relativeTime(notice.at)} />
      <T tint={color.muted}>{notice.text}</T>
    </> : <Empty title="Notificación no disponible" icon="bell" />}
  </Page>;
}
