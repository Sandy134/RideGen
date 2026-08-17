import { useEffect } from 'react';
import { useWindowDimensions } from 'react-native';
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import {
  HEADLIGHT_OPACITY,
  SPLASH_TIMELINE,
  SUSPENSION_DROP,
} from '@/features/splash/constants';
import { useSplashAudio } from '@/features/splash/hooks/useSplashAudio';

type UseSplashSequenceOptions = {
  /** Called once, after the motorcycle has fully exited to the right. */
  onFinish: () => void;
};

/**
 * Drives the splash timeline on the UI thread and exposes ready-to-use
 * animated styles. All phase offsets/durations live in `SPLASH_TIMELINE`.
 *
 * Sequence:
 *   black → engine idle → headlight fades in → silhouette appears →
 *   rides in (ease-in-out) → stops with a suspension settle → headlight dims →
 *   text fades in → hold → engine rev → accelerates out → onFinish()
 */
export function useSplashSequence({ onFinish }: UseSplashSequenceOptions) {
  const { width } = useWindowDimensions();
  // Audio owns the full engine lifecycle AND the navigation hand-off: it fires
  // onFinish only after the rev has finished, so navigation never lands while a
  // sound is still playing. The exit animation below is unchanged; it simply no
  // longer triggers navigation itself.
  useSplashAudio({ onFinish });

  // translateX: start off-screen left, 0 == centered, +width == off right.
  const bikeX = useSharedValue(-width);
  // translateY: suspension. Positive == compressed downward.
  const bikeY = useSharedValue(0);
  const bikeOpacity = useSharedValue(0);
  const headlightOpacity = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const textY = useSharedValue(14);

  useEffect(() => {
    const t = SPLASH_TIMELINE;

    // 1. Headlight fades in first, alone in the dark.
    headlightOpacity.value = withDelay(
      t.headlightIn.at,
      withTiming(HEADLIGHT_OPACITY.bright, {
        duration: t.headlightIn.dur,
        easing: Easing.out(Easing.quad),
      }),
    );

    // 2. Silhouette gradually materializes.
    bikeOpacity.value = withDelay(
      t.bikeAppear.at,
      withTiming(1, { duration: t.bikeAppear.dur, easing: Easing.out(Easing.quad) }),
    );

    // 3. Rides in from the left and eases to a stop (ease-in-out = a rider
    //    accelerating, cruising, then braking to a halt), then...
    // 5. ...accelerates smoothly off to the right (ease-in = pulling away).
    bikeX.value = withSequence(
      withDelay(
        t.ride.at,
        withTiming(0, { duration: t.ride.dur, easing: Easing.inOut(Easing.cubic) }),
      ),
      withDelay(
        // hold spans from end-of-ride until exit.at
        t.exit.at - (t.ride.at + t.ride.dur),
        withTiming(width, { duration: t.exit.dur, easing: Easing.in(Easing.cubic) }),
      ),
    );

    // 4. Suspension settle right as the bike stops: a small compress that
    //    springs back — the weight of the bike loading the forks. Overdamped
    //    on the rebound so it settles once, cleanly, with no cartoon bounce.
    bikeY.value = withDelay(
      t.suspension.at,
      withSequence(
        withTiming(SUSPENSION_DROP, {
          duration: t.suspension.dur * 0.4,
          easing: Easing.out(Easing.quad),
        }),
        withSpring(0, { damping: 15, stiffness: 120, mass: 0.9 }),
      ),
    );

    // Headlight dims slightly once stopped.
    headlightOpacity.value = withDelay(
      t.headlightDim.at,
      withTiming(HEADLIGHT_OPACITY.dimmed, {
        duration: t.headlightDim.dur,
        easing: Easing.out(Easing.quad),
      }),
    );

    // Text fades + rises in.
    textOpacity.value = withDelay(
      t.textIn.at,
      withSequence(
        withTiming(1, { duration: t.textIn.dur, easing: Easing.out(Easing.quad) }),
        // fade back out as the bike leaves
        withDelay(
          t.exit.at - (t.textIn.at + t.textIn.dur),
          withTiming(0, { duration: t.exit.dur * 0.7 }),
        ),
      ),
    );
    textY.value = withDelay(
      t.textIn.at,
      withTiming(0, { duration: t.textIn.dur, easing: Easing.out(Easing.quad) }),
    );

    // Shared values are stable; run the timeline once. Audio is scheduled
    // independently inside useSplashAudio.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bikeStyle = useAnimatedStyle(() => ({
    opacity: bikeOpacity.value,
    transform: [{ translateX: bikeX.value }, { translateY: bikeY.value }],
  }));

  const headlightStyle = useAnimatedStyle(() => ({
    opacity: headlightOpacity.value,
    transform: [{ translateX: bikeX.value }, { translateY: bikeY.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: textY.value }],
  }));

  return { bikeStyle, headlightStyle, textStyle };
}
