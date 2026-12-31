import { router } from 'expo-router';
import type { Feature } from '@/data/model';

export function go(feature: Feature, target?: string) {
  router.navigate({ pathname: `/${feature}`, params: { target: target ?? '' } });
}
