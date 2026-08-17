/**
 * Decides whether the animated splash should play on this launch.
 *
 * Development: always replay the splash so the animation is easy to iterate
 * on — every reload shows it.
 *
 * Production: the intent is "show only once" (e.g. first launch after install,
 * gated by a persisted flag). That persistence is not wired up yet, so until it
 * lands this falls through to showing the splash. Implement the once-only check
 * in the marked branch before release.
 */
export function shouldShowSplash(): boolean {
  if (__DEV__) {
    // Dev builds: always show.
    return true;
  }

  // TODO(pre-production): replace with the persisted "seen splash" check so the
  // splash plays only on first launch. Defaults to showing until then.
  return true;
}
