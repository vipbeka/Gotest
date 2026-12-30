import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { roadLine, symbolMark, wordmark } from '@/components/brand/marks';
import { colors } from '@/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Length of `roadLine.d`, rounded up so the end is always covered. */
const ROAD_LENGTH = 519;

/** Sizes against the width of the symbol, measured from the kit's splash video. */
const NAME_WIDTH = 0.865;
const NAME_GAP = 0.275;

export const splashLogoRatio =
  symbolMark.height / symbolMark.width +
  NAME_GAP +
  (NAME_WIDTH * wordmark.height) / wordmark.width;

/** The kit's timing: road, then dot, then name, done well inside the book's three seconds (p.19). */
export const NAME_AT = 1700;
export const SPLASH_MS = 2300;

interface SplashLogoProps {
  /** Width of the symbol. */
  width: number;
  /** True draws it. False shows the kit's own artwork, so set it once the drawing is over. */
  animate: boolean;
}

export function SplashLogo({ width, animate }: SplashLogoProps) {
  const from = animate ? 0 : 1;
  const road = useSharedValue(from);
  const dot = useSharedValue(from);
  const name = useSharedValue(from);

  useEffect(() => {
    if (!animate) return;
    const pop = Easing.bezier(0.3, 0, 0.4, 1);
    road.value = withTiming(1, { duration: 1367, easing: Easing.bezier(0.65, 0, 0.35, 1) });
    dot.value = withDelay(
      1300,
      withSequence(
        withTiming(1.25, { duration: 267, easing: pop }),
        withTiming(1, { duration: 233, easing: pop }),
      ),
    );
    name.value = withDelay(NAME_AT, withTiming(1, { duration: 400 }));
  }, [animate, road, dot, name]);

  const roadProps = useAnimatedProps(() => ({
    strokeDashoffset: ROAD_LENGTH * (1 - road.value),
    // A round end would still show as a blob while the road has no length.
    strokeOpacity: road.value > 0 ? 1 : 0,
  }));
  const dotProps = useAnimatedProps(() => ({ r: roadLine.dotRadius * dot.value }));
  const nameStyle = useAnimatedStyle(() => ({
    opacity: name.value,
    transform: [{ translateY: (1 - name.value) * 10 }],
  }));

  const nameWidth = width * NAME_WIDTH;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="قو سبوت"
      style={{ alignItems: 'center', gap: width * NAME_GAP }}>
      <Svg
        width={width}
        height={(width * symbolMark.height) / symbolMark.width}
        viewBox={symbolMark.viewBox}
        fill="none">
        {animate ? (
          <>
            <Path
              d={roadLine.d}
              stroke={colors.road}
              strokeWidth={roadLine.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <AnimatedPath
              d={roadLine.d}
              stroke={colors.white}
              strokeWidth={roadLine.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={[ROAD_LENGTH, ROAD_LENGTH]}
              animatedProps={roadProps}
            />
            <AnimatedCircle cx={0} cy={0} fill={colors.yellow} animatedProps={dotProps} />
          </>
        ) : (
          <>
            <Path d={symbolMark.body} fill={colors.white} />
            <Path d={symbolMark.dots} fill={colors.yellow} />
          </>
        )}
      </Svg>
      <Animated.View style={nameStyle}>
        <Svg
          width={nameWidth}
          height={(nameWidth * wordmark.height) / wordmark.width}
          viewBox={wordmark.viewBox}>
          <Path d={wordmark.body} fill={colors.white} />
          <Path d={wordmark.dots} fill={colors.yellow} />
        </Svg>
      </Animated.View>
    </View>
  );
}
