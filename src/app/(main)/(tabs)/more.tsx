import { Fragment } from 'react';
import { canAccess } from '@/data/access';
import { menu, menuGroups } from '@/data/catalog';
import { useDemo } from '@/data/store';
import { color } from '@/components/theme';
import { go } from '@/components/navigation';
import { Page, PageTitle } from '@/components/page';
import { Card, Row, Rule, T } from '@/components/ui';

export default function MorePage() {
  const { scope } = useDemo();
  return <Page>
    <PageTitle title="Más opciones" />
    <Card>
      <Row icon="zap" title="Asistente de Patio" onPress={() => go('assistant')} />
      <Rule />
      <Row icon="bell" title="Notificaciones" onPress={() => go('notifications')} />
    </Card>
    {menuGroups.map(group => <Fragment key={group.name}>
      <T variant="label" tint={color.subtle}>{group.name}</T>
      <Card>
        {group.keys.filter(feature => canAccess(feature, scope)).map((feature, index) => <Fragment key={feature}>
          {index > 0 && <Rule />}
          <Row icon={menu[feature].icon} title={menu[feature].title} onPress={() => go(feature)} />
        </Fragment>)}
      </Card>
    </Fragment>)}
  </Page>;
}
