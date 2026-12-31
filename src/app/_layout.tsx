import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold, useFonts } from '@expo-google-fonts/manrope';
import Feather from '@expo/vector-icons/Feather';
import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { color } from '@/components/theme';
import { DemoProvider, useDemo } from '@/data/store';

function AppContent() {
  const { ready } = useDemo();
  if (!ready) return <Loading />;
  return <><StatusBar style="dark" /><Slot /></>;
}

function Loading() {
  return <View style={{ flex: 1, backgroundColor: color.background, alignItems: 'center', justifyContent: 'center' }}>
    <ActivityIndicator size="large" color={color.green} />
  </View>;
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold, ...Feather.font,
  });
  if (!loaded && !error) return <Loading />;
  return <DemoProvider><AppContent /></DemoProvider>;
}
