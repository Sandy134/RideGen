import { StatusBar } from 'expo-status-bar';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Headlight } from '@/features/splash/components/Headlight';
import { BIKE_SIZE, SPLASH_COLORS, SPLASH_TEXT } from '@/features/splash/constants';
import { useSplashSequence } from '@/features/splash/hooks/useSplashSequence';

type SplashSequenceProps = {
  /** Fired once the exit animation completes (e.g. navigate to Login). */
  onFinish: () => void;
};

/**
 * Full-screen animated splash. Composes the headlight glow, the motorcycle
 * silhouette and the wordmark, delegating all timeline logic to
 * `useSplashSequence`.
 */
export function SplashSequence({ onFinish }: SplashSequenceProps) {
  const { bikeStyle, headlightStyle, textStyle } = useSplashSequence({ onFinish });

  return (
    <View style={styles.container}>
      <StatusBar style="light" hidden />

      <View style={styles.stage}>
        {/* Headlight sits in front of the bike (right side) and shares its
            motion, so the beam travels and settles with the motorcycle. */}
        <Animated.View style={[styles.headlight, headlightStyle]} pointerEvents="none">
          <Headlight />
        </Animated.View>

        <Animated.View style={bikeStyle}>
          <Image
            source={require('../../../assets/images/bike_splash.png')}
            style={styles.bike}
            resizeMode="contain"
            fadeDuration={0}
          />
        </Animated.View>
      </View>

      <Animated.View style={[styles.textBlock, textStyle]}>
        <Text style={styles.title}>{SPLASH_TEXT.title}</Text>
        {SPLASH_TEXT.taglineLines.map((line) => (
          <Text key={line} style={styles.tagline}>
            {line}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SPLASH_COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bike: {
    // Scaled proportionally from the source PNG (aspect ≈ 1.525). Anchored to
    // the shared BIKE_SIZE width so the bike keeps the silhouette's footprint;
    // height is derived from the true aspect ratio so the image is never
    // stretched. `resizeMode="contain"` guarantees no distortion regardless.
    width: BIKE_SIZE.width,
    height: Math.round(BIKE_SIZE.width / 1.525),
  },
  headlight: {
    position: 'absolute',
    // Anchor the Headlight artboard so its *source* glow (local ≈ (56, 68) in
    // the 300x160 artboard) lands on the bike's front lamp — the bike faces
    // right, so the lamp is toward the front-right and just above center. The
    // beam then projects forward-right, past the front wheel. Tuned against
    // BIKE_SIZE.width (260) centered in the stage.
    left: 108,
    top: -14,
  },
  textBlock: {
    marginTop: 44,
    alignItems: 'center',
  },
  title: {
    color: SPLASH_COLORS.title,
    fontSize: 36,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 12,
  },
  tagline: {
    color: SPLASH_COLORS.tagline,
    fontSize: 15,
    lineHeight: 22,
  },
});
