import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useDemo } from './demo-context';
import type { DemoData } from './model';
import { visibleProperties } from './access';

type Change = (data: DemoData) => DemoData | string;

// Screen state is temporary and resets when the screen loses focus.
export function useScreenState() {
  const parent = useDemo();
  const [data, setData] = useState(parent.data);
  const current = useRef(data);
  const change = useCallback((apply: Change, success?: string) => {
    const next = apply(current.current);
    if (typeof next === 'string') {
      parent.toast(next);
      return false;
    }
    current.current = next;
    setData(next);
    if (success) parent.toast(success);
    return true;
  }, [parent.toast]);

  useFocusEffect(useCallback(() => () => {
    current.current = parent.data;
    setData(parent.data);
  }, [parent.data]));

  return {
    ...parent, data, change,
    community: data.communities[parent.scope],
    properties: visibleProperties(data, parent.role, parent.scope),
  };
}

export type ScreenState = ReturnType<typeof useScreenState>;

