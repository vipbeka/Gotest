import { createContext, use } from 'react';
import { View, type ViewProps } from 'react-native';

import { grounds, type GroundColors, type GroundName } from '@/theme';

const GroundContext = createContext<GroundName>('sand');

/** Paints a background and tells everything on it which colours to use. */
export function Ground({ name, style, ...rest }: ViewProps & { name: GroundName }) {
  return (
    <GroundContext value={name}>
      <View {...rest} style={[{ backgroundColor: grounds[name].fill }, style]} />
    </GroundContext>
  );
}

export function useGroundName(): GroundName {
  return use(GroundContext);
}

/** What a card, a chip or a quiet button is painted with, so it stands out from what it sits on. */
export const raised = (on: GroundName): GroundName => (on === 'sand' ? 'white' : 'sand');

export function useGround(): GroundColors {
  return grounds[useGroundName()];
}
