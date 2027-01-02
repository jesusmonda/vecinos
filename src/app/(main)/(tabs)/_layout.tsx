import { NativeTabs } from 'expo-router/native-tabs';
import { Platform } from 'react-native';
import { color } from '@/components/theme';

const tabContentStyle = { backgroundColor: color.background };

export default function TabLayout() {
  return <NativeTabs tintColor={color.green}
    backgroundColor={Platform.OS === 'android' ? color.background : 'transparent'}
    blurEffect="none" shadowColor="transparent"
    iconColor={{ default: color.muted, selected: color.green }}
    labelStyle={{ default: { color: color.muted }, selected: { color: color.green } }}>
    <NativeTabs.Trigger name="(home)" contentStyle={tabContentStyle}>
      <NativeTabs.Trigger.Label>Inicio</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
    </NativeTabs.Trigger>
    <NativeTabs.Trigger name="calendar" contentStyle={tabContentStyle}>
      <NativeTabs.Trigger.Label>Agenda</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
    </NativeTabs.Trigger>
    <NativeTabs.Trigger name="chats" contentStyle={tabContentStyle}>
      <NativeTabs.Trigger.Label>Chat</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon sf={{ default: 'bubble.left.and.bubble.right', selected: 'bubble.left.and.bubble.right.fill' }} md="forum" />
    </NativeTabs.Trigger>
    <NativeTabs.Trigger name="more" contentStyle={tabContentStyle}>
      <NativeTabs.Trigger.Label>Más</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon sf="ellipsis" md="more_horiz" />
    </NativeTabs.Trigger>
  </NativeTabs>;
}
