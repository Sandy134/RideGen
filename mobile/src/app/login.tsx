import { useCallback, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

const TEASER_IMAGE = require('../../assets/images/RideGen Landing Page.png');

const BACKGROUND = '#121212';
const IMAGE_FADE_IN_MS = 600;

export default function TeaserEndingRoute() {
  const imageOpacity = useRef(new Animated.Value(0)).current;

  // Begin the fade only once the image has fully decoded so the teaser
  // resolves in a single continuous fade with no intermediate frame.
  const handleLoad = useCallback(() => {
    Animated.timing(imageOpacity, {
      toValue: 1,
      duration: IMAGE_FADE_IN_MS,
      useNativeDriver: true,
    }).start();
  }, [imageOpacity]);

  return (
    <View style={styles.container}>
      <Animated.Image
        source={TEASER_IMAGE}
        style={[styles.image, { opacity: imageOpacity }]}
        resizeMode="cover"
        onLoad={handleLoad}
        fadeDuration={0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
});
