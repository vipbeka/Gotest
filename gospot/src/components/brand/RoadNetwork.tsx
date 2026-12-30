import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { roadNetwork } from '@/components/brand/marks';

interface RoadNetworkProps {
  width: number;
  height: number;
  /** The spot on the kit's tile that lands in the top left corner. */
  left: number;
  top: number;
}

/** Every tile number a stretch of this length touches. */
const tiles = (start: number, length: number) => {
  const first = Math.floor(start / roadNetwork.tile);
  const last = Math.floor((start + length) / roadNetwork.tile);
  return Array.from({ length: last - first + 1 }, (_, i) => (first + i) * roadNetwork.tile);
};

/**
 * The quiet network for large dark surfaces (p.16). Roads cross the tile's 100-unit grid halfway along
 * each side, so a car centred there, facing across that side, is always on the road.
 */
export function RoadNetwork({ width, height, left, top }: RoadNetworkProps) {
  return (
    <Svg
      width={width}
      height={height}
      viewBox={`${left} ${top} ${width} ${height}`}
      fill="none"
      style={StyleSheet.absoluteFill}>
      {tiles(top, height).flatMap((y) =>
        tiles(left, width).map((x) => (
          <Path
            key={`${x} ${y}`}
            x={x}
            y={y}
            d={roadNetwork.d}
            stroke={roadNetwork.color}
            strokeWidth={roadNetwork.width}
          />
        )),
      )}
    </Svg>
  );
}
