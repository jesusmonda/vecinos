import { router, Stack } from 'expo-router';
import { Platform } from 'react-native';
import { go } from './navigation';
import { color } from './theme';

export function createHeaderAction(label: string, onPress: () => void) {
  return <Stack.Toolbar placement="right" tintColor={color.green}>
    <Stack.Toolbar.Button tintColor={color.green} icon={Platform.OS === 'ios' ? 'plus' : require('../../assets/plus.xml')}
      accessibilityLabel={label} onPress={onPress} />
  </Stack.Toolbar>;
}

// Return the toolbar directly so Expo Router can register it with each screen.
export function headerActions(unread: boolean, community?: { name: string; onPress: () => void }, hideNotifications = false) {
  return <Stack.Toolbar placement="right" tintColor={color.green}>
    {community ? <Stack.Toolbar.Button tintColor={color.green}
      icon={Platform.OS === 'ios' ? 'building.2' : require('../../assets/community.xml')}
      accessibilityLabel={`Cambiar comunidad. Actual: ${community.name}`}
      onPress={community.onPress} /> : null}
    {!hideNotifications && <Stack.Toolbar.Button tintColor={color.green}
      icon={Platform.OS === 'ios' ? 'bell' : require('../../assets/notifications.xml')}
      accessibilityLabel={unread ? 'Notificaciones, hay avisos sin leer' : 'Notificaciones'}
      onPress={() => go('notifications')}>
      {unread && <Stack.Toolbar.Badge>•</Stack.Toolbar.Badge>}
    </Stack.Toolbar.Button>}
    <Stack.Toolbar.Button tintColor={color.green}
      icon={Platform.OS === 'ios' ? 'person.crop.circle' : require('../../assets/profile.xml')}
      accessibilityLabel="Perfil y cambiar rol" onPress={() => router.navigate('/profile')} />
  </Stack.Toolbar>;
}
