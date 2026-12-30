import Svg, { Circle } from 'react-native-svg';

import { colors } from '@/theme';

/** Across the outer ring. */
export const HERE_SIZE = 184;

/** The customer on the map: the yellow dot in two rings, at the sizes of the book's home screen. */
export function HereArt() {
  return (
    <>
      <Circle r={92} fill={colors.yellow} fillOpacity={0.12} />
      <Circle r={57} fill={colors.yellow} fillOpacity={0.22} />
      <Circle r={30} fill={colors.yellow} />
    </>
  );
}

export function Here() {
  return (
    <Svg width={HERE_SIZE} height={HERE_SIZE} viewBox="-92 -92 184 184">
      <HereArt />
    </Svg>
  );
}
