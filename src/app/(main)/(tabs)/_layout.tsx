import { NativeTabs } from 'expo-router/native-tabs';
import { color } from '@/components/theme';

export default function TabLayout() {
  return <NativeTabs tintColor={color.green}
    iconColor={{ default: color.muted, selected: color.green }}
    labelStyle={{ default: { color: color.muted }, selected: { color: color.green } }}>
    <NativeTabs.Trigger name="(home)">
      <NativeTabs.Trigger.Label>Inicio</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
    </NativeTabs.Trigger>
    <NativeTabs.Trigger name="calendar">
      <NativeTabs.Trigger.Label>Agenda</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
    </NativeTabs.Trigger>
    <NativeTabs.Trigger name="chats">
      <NativeTabs.Trigger.Label>Chat</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon sf={{ default: 'bubble.left.and.bubble.right', selected: 'bubble.left.and.bubble.right.fill' }} md="forum" />
    </NativeTabs.Trigger>
    <NativeTabs.Trigger name="more">
      <NativeTabs.Trigger.Label>Más</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon sf="ellipsis" md="more_horiz" />
    </NativeTabs.Trigger>
  </NativeTabs>;
}
