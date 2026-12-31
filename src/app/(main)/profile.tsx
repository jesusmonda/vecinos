import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useDemo } from '@/data/store';
import { users } from '@/data/access';
import { Sheet } from '@/components/forms';
import { Page, PageTitle } from '@/components/page';
import { color } from '@/components/theme';
import { Badge, Button, Card, Row, Rule, Section, T } from '@/components/ui';

export default function ProfilePage() {
  const { role, setRole, reset } = useDemo();
  const [confirm, setConfirm] = useState(false);
  return <Page>
    <PageTitle title="Perfil de demostración" detail="Cambia de perfil para probar la gestión y la experiencia del propietario." />
    <Section title="Elegir perfil">
      <Card>
        <Row icon="user" title={users.owner.name} detail="Propietaria en Residencial Los Olivos y Bloque A"
          end={role === 'owner' && <Badge>Perfil activo</Badge>}
          onPress={() => { setRole('owner'); router.dismissTo('/'); }} />
        <Rule />
        <Row icon="briefcase" tone="blue" title={users.admin.name} detail="Administrador de ambas comunidades"
          end={role === 'admin' && <Badge>Perfil activo</Badge>}
          onPress={() => { setRole('admin'); router.dismissTo('/'); }} />
      </Card>
    </Section>
    <Card style={{ padding: 16, alignItems: 'flex-start', gap: 8 }}>
      <T variant="title">Datos de la demo</T>
      <T tint={color.muted}>Los cambios se guardan en este dispositivo y se comparten entre los dos perfiles de la demo.</T>
      <Button label="Restablecer datos" variant="outline" icon="rotate-ccw" onPress={() => setConfirm(true)} />
    </Card>
    {confirm && <Sheet title="Restablecer la demo" close={() => setConfirm(false)}>
      <T tint={color.muted}>Se borrarán los cambios locales y volverán los datos de ejemplo.</T>
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'flex-end' }}>
        <Button label="Cancelar" variant="outline" onPress={() => setConfirm(false)} />
        <Button label="Restablecer" variant="danger" onPress={() => { setConfirm(false); reset(); router.dismissTo('/'); }} />
      </View>
    </Sheet>}
  </Page>;
}
