import { router, useLocalSearchParams } from 'expo-router';

export function useCreateSheet() {
  const { create } = useLocalSearchParams<{ create?: string }>();
  return { creating: create === '1', closeCreate: () => router.setParams({ create: '' }) };
}
