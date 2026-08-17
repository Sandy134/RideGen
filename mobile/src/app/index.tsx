import { router } from 'expo-router';
import { useEffect } from 'react';

import { SplashSequence } from '@/features/splash/SplashSequence';
import { shouldShowSplash } from '@/features/splash/shouldShowSplash';

export default function SplashRoute() {
  // Evaluated once per launch. In dev this is always true (replay the splash);
  // in production it will defer to the once-only check.
  const showSplash = shouldShowSplash();

  useEffect(() => {
    if (!showSplash) {
      // Nothing to animate — go straight to login.
      router.replace('/login');
    }
  }, [showSplash]);

  if (!showSplash) {
    return null;
  }

  return (
    <SplashSequence
      onFinish={() => {
        // Replace so the splash cannot be returned to via back navigation.
        router.replace('/login');
      }}
    />
  );
}
