import Svg, { Circle, Rect } from 'react-native-svg';

import { CarArt } from '@/components/brand/Car';
import { carSpots, commonRepairs } from '@/data/seed';
import { colors } from '@/theme';

/** Where each side of the car is, in the drawing's own units, in the order of `carSpots`. */
const sides = [
  [0, -34],
  [16, -24],
  [16, 26],
  [0, 36],
  [-16, 26],
  [-16, -24],
] as const;

/** What the picture is centred on, and how much of the car fits in it. */
function view(spot: string): { x: number; y: number; frame: number; part?: boolean } {
  const [x, y] = sides[carSpots.findIndex((name) => name === spot)] ?? [];
  if (x !== undefined && y !== undefined) return { x, y, frame: 70 };
  const repair = commonRepairs.find(({ label }) => label === spot);
  if (repair) return { x: repair.on[0], y: repair.on[1], frame: 48, part: true };
  return { x: 0, y: 0, frame: 110 };
}

/**
 * Stands in for a real photo: the kit's car on its road, seen from where the employee stood. A part that
 * needs repair is ringed.
 */
export function CarPhoto({ spot, size }: { spot: string; size: number }) {
  const { x, y, frame, part } = view(spot);
  return (
    <Svg width={size} height={size} viewBox={`${x - frame / 2} ${y - frame / 2} ${frame} ${frame}`}>
      <Rect x={-80} y={-100} width={160} height={200} fill={colors.sandDark} />
      <Rect x={-34} y={-100} width={68} height={200} fill={colors.road} />
      <CarArt color="white" />
      {part && <Circle cx={x} cy={y} r={11} fill="none" stroke={colors.yellow} strokeWidth={3} />}
    </Svg>
  );
}
