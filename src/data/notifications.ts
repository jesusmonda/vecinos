import { Platform } from 'react-native';

export async function activateNotifications() {
  const notifications = await import('expo-notifications');
  if (Platform.OS === 'android') {
    await notifications.setNotificationChannelAsync('patio', {
      name: 'Comunidad',
      importance: notifications.AndroidImportance.HIGH,
    });
  }
  const permissions = await notifications.getPermissionsAsync();
  if (permissions.granted) return true;
  return (await notifications.requestPermissionsAsync()).granted;
}

export async function scheduleNotice(title: string, body: string, date?: Date) {
  try {
    const notifications = await import('expo-notifications');
    if (!(await notifications.getPermissionsAsync()).granted) return false;
    notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
      }),
    });
    const trigger = date
      ? { type: notifications.SchedulableTriggerInputTypes.DATE, date, channelId: 'patio' }
      : Platform.OS === 'android' ? { channelId: 'patio' } : null;
    await notifications.scheduleNotificationAsync({ content: { title, body }, trigger });
    return true;
  } catch {
    return false;
  }
}
