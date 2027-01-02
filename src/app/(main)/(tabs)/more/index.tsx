import { Fragment } from 'react';
import { canAccess } from '@/data/access';
import { menu, menuGroups } from '@/data/catalog';
import { useDemo } from '@/data/demo-context';
import { color } from '@/components/theme';
import { go } from '@/components/navigation';
import { Page } from '@/components/page';
import { Card, Row, T } from '@/components/ui';

export default function MorePageScreen() {
  const { role, scope } = useDemo();
  return <Page>
    <Card>
      <Row icon="zap" title="Asistente" onPress={() => go('assistant')} />
      <Row icon="bell" title="Notificaciones" onPress={() => go('notifications')} />
    </Card>
    {menuGroups.map(group => <Fragment key={group.name}>
      <T variant="label" tint={color.subtle}>{group.name}</T>
      <Card>
        {group.keys.filter(feature => canAccess(feature, scope) && (feature !== 'subscription' || role === 'admin')).map(feature => <Row key={feature} icon={menu[feature].icon} title={menu[feature].title} onPress={() => go(feature)} />
        )}
      </Card>
    </Fragment>)}
  </Page>;
}
