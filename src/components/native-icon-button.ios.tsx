import { Button, Host } from '@expo/ui/swift-ui';
import { accessibilityLabel, buttonStyle, controlSize, labelStyle } from '@expo/ui/swift-ui/modifiers';
import { isLiquidGlassAvailable } from 'expo-glass-effect';
import type { SFSymbol } from 'sf-symbols-typescript';
import { View } from 'react-native';
import { color } from './theme';

const symbols: Record<string, SFSymbol> = {
  x: 'xmark', bell: 'bell', send: 'paperplane.fill',
  'chevron-left': 'chevron.left', 'chevron-right': 'chevron.right',
};

export function NativeIconButton({ icon, label, onPress, badge }: { icon: string; label: string; onPress: () => void; badge?: boolean }) {
  return <View style={{ width: 48, height: 48 }}>
    <Host seedColor={color.green} style={{ width: 48, height: 48 }}>
      <Button label={label} systemImage={symbols[icon] ?? 'ellipsis'} onPress={onPress}
        modifiers={[buttonStyle(isLiquidGlassAvailable() ? 'glass' : 'bordered'), labelStyle('iconOnly'), controlSize('large'), accessibilityLabel(label)]} />
    </Host>
    {badge && <View pointerEvents="none" style={{ position: 'absolute', right: 3, top: 3, width: 8, height: 8, borderRadius: 4, backgroundColor: color.redInk }} />}
  </View>;
}
