import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { arabicLogo, symbolMark } from '@/components/brand/marks';
import { useGround } from '@/components/Ground';

/** Minimum widths from the book (p.8). Below these the dots close up. */
const logos = {
  arabic: { art: arabicLogo, minWidth: 110 },
  symbol: { art: symbolMark, minWidth: 16 },
} as const;

type LogoKind = keyof typeof logos;

/** The book's clear space (p.8): one dot on every side, free of text, pictures and edges. */
export function clearSpace(kind: LogoKind, width: number): number {
  const { art } = logos[kind];
  return (width * art.dot) / art.width;
}

/**
 * The mark as supplied. Colours follow the ground (p.9) and the clear space is built in as padding,
 * so neighbours cannot crowd it. Use one version per screen: never the symbol beside the full logo.
 */
export function Logo({ kind, width }: { kind: LogoKind; width: number }) {
  const ground = useGround();
  const { art, minWidth } = logos[kind];
  const drawn = Math.max(width, minWidth);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="قو سبوت"
      style={{ padding: clearSpace(kind, drawn) }}>
      <Svg width={drawn} height={(drawn * art.height) / art.width} viewBox={art.viewBox}>
        <Path d={art.body} fill={ground.ink} />
        <Path d={art.dots} fill={ground.dot} />
      </Svg>
    </View>
  );
}
