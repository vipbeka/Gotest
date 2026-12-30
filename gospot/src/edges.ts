import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** The row at the top of every screen, as tall as its button. */
export const BAR = 46;

/** What every screen keeps clear at its top and bottom, on phones with a notch and without one. */
export function useEdges() {
  const { top, bottom } = useSafeAreaInsets();
  return { top: Math.max(top, 12), bottom: Math.max(bottom, 16) + 8 };
}
