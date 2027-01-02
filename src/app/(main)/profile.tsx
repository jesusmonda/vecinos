import { useState } from 'react';
import { router } from 'expo-router';
import { View } from 'react-native';
import { useDemo } from '@/data/demo-context';
import { users, unitLabel, visibleProperties } from '@/data/access';
import { Sheet } from '@/components/forms';
import { Page } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Button, Card, Row, Rule, Section, T } from '@/components/ui';

export default function ProfilePageScreen() {
  const { reset, role, setRole, data, scope } = useDemo();
  const houses = visibleProperties(data, 'owner', scope).map(property => unitLabel(property.label)).join(' · ');
  const [confirm, setConfirm] = useState(false);
  return <Page>
    <Section title="Elegir perfil">
      <Card>
        <Row icon="user" title="Propietario" detail={houses || "Perfil de propietario"}
          end={role === 'owner' && <Badge>Perfil activo</Badge>}
          onPress={() => { setRole('owner'); router.dismissTo('/'); }} />
        <Rule />
        <Row icon="briefcase" tone="blue" title={users.admin.name} detail="Gestión de las comunidades"
          end={role === 'admin' && <Badge>Perfil activo</Badge>}
          onPress={() => { setRole('admin'); router.dismissTo('/'); }} />
      </Card>
    </Section>
    <Card style={{ padding: 16, alignItems: 'flex-start', gap: 8 }}>
      <T variant="title">Datos de la demo</T>
      <T tint={color.muted}>Los cambios son temporales y se descartan al salir de cada vista.</T>
      <Button label="Restablecer datos" variant="outline" icon="rotate-ccw" onPress={() => setConfirm(true)} />
    </Card>
    {confirm && <Sheet title="Restablecer la demo" close={() => setConfirm(false)}>
      <T tint={color.muted}>Volverán los datos de ejemplo y se restablecerá el perfil inicial.</T>
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'flex-end' }}>
        <Button label="Cancelar" variant="outline" onPress={() => setConfirm(false)} />
        <Button label="Restablecer" variant="danger" onPress={() => { setConfirm(false); reset(); router.dismissTo('/'); }} />
      </View>
    </Sheet>}
  </Page>;
}
