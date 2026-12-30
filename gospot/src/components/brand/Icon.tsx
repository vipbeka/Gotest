import Svg, { Circle, Path } from 'react-native-svg';

import { icons, type IconName } from '@/components/brand/icons';
import { useGround } from '@/components/Ground';

export function Icon({ name, size = 28 }: { name: IconName; size?: number }) {
  const ground = useGround();
  const icon = icons[name];
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Path
        d={icon.d}
        stroke={ground.ink}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={icon.cx} cy={icon.cy} r={4} fill={ground.dot} />
    </Svg>
  );
}
