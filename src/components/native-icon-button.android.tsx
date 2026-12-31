import { Host, Icon, IconButton } from '@expo/ui/jetpack-compose';
import { View } from 'react-native';
import { color } from './theme';

const icons: Record<string, number> = {
  x: require('../../assets/close.xml'),
  bell: require('../../assets/notifications.xml'),
  send: require('../../assets/send.xml'),
  'chevron-left': require('../../assets/chevron-left.xml'),
  'chevron-right': require('../../assets/chevron-right.xml'),
};

export function NativeIconButton({ icon, label, onPress, badge }: { icon: string; label: string; onPress: () => void; badge?: boolean }) {
  return <View style={{ width: 48, height: 48 }}>
    <Host seedColor={color.green} style={{ width: 48, height: 48 }}>
      <IconButton onClick={onPress}><Icon source={icons[icon] ?? icons.x} contentDescription={label} /></IconButton>
    </Host>
    {badge && <View pointerEvents="none" style={{ position: 'absolute', right: 3, top: 3, width: 8, height: 8, borderRadius: 4, backgroundColor: color.redInk }} />}
  </View>;
}
