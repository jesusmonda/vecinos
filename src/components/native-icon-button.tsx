import { Pressable } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import { color } from './theme';

export function NativeIconButton({ icon, label, onPress }: { icon: string; label: string; onPress: () => void; badge?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
    <Feather name={icon as ComponentProps<typeof Feather>['name']} size={20} color={color.green} />
  </Pressable>;
}
