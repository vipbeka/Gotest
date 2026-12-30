import Svg, { G, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme';

interface CarProps {
  color: 'white' | 'yellow';
  /** Bumper to bumper. */
  length: number;
  /** Degrees clockwise from facing up. Forward along an Arabic line is -90. */
  heading?: number;
}

/**
 * The kit's car seen from above (12 Illustrations). It always sits on a road (p.18), except on the
 * kit's photo screen, where it stands on yellow and has black lights.
 */
export function CarArt({ color, lights = colors.yellow }: Pick<CarProps, 'color'> & { lights?: string }) {
  return (
    <>
      <Rect x={-23} y={-26} width={46} height={14} rx={4} fill={colors.asphalt} />
      <Rect x={-23} y={18} width={46} height={14} rx={4} fill={colors.asphalt} />
      <Rect x={-20} y={-44} width={40} height={88} rx={15} fill={colors[color]} />
      <Path d="M-15 -16Q0 -25 15 -16L12 -3H-12Z" fill={colors.asphalt} />
      <Path d="M-12 24H12L14 33Q0 38 -14 33Z" fill={colors.asphalt} />
      <Rect x={-16} y={-42} width={9} height={5} rx={2.5} fill={lights} />
      <Rect x={7} y={-42} width={9} height={5} rx={2.5} fill={lights} />
    </>
  );
}

export function Car({ color, length, heading = 0 }: CarProps) {
  return (
    <Svg width={length} height={length} viewBox="-44 -44 88 88">
      <G rotation={heading}>
        <CarArt color={color} />
      </G>
    </Svg>
  );
}
