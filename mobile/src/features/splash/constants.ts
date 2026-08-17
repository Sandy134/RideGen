/**
 * Splash screen tuning values.
 *
 * All timings are in milliseconds and all distances in points. Keeping them
 * here makes the whole animation timeline adjustable from a single file
 * without touching the orchestration logic.
 *
 * The phases are authored as absolute offsets from t=0 so the sequence is easy
 * to read top-to-bottom and reason about as a single ~5.9s timeline.
 */

export const SPLASH_COLORS = {
  /** Dark theme background (per spec). */
  background: '#121212',
  /** Motorcycle silhouette fill — light tone for contrast against the dark bg. */
  bike: '#EDEDED',
  /** Warm headlight glow. */
  headlight: '#FFE9B8',
  /** Primary wordmark text. */
  title: '#FFFFFF',
  /** Muted tagline text. */
  tagline: '#9A9A9A',
} as const;

/**
 * Absolute timeline. Each `at` is the start offset from t=0; each `dur` is the
 * length of that phase. Total runtime ≈ exit.at + exit.dur ≈ 5900ms, which
 * lands in the 5.5–6.0s target window.
 *
 * Beats (per spec):
 *   0.0s  dark (#121212)
 *   0.6s  headlight glow fades in, bike still hidden
 *   1.2s  silhouette gradually materializes
 *   1.6s  rides in from the left (ease-in accelerate → decelerate to stop)
 *   3.0s  reaches center, decelerating naturally
 *   3.2s  subtle front-suspension compression + rebound
 *   3.5s  headlight intensity slowly reduces
 *   3.8s  wordmark + tagline fade in
 *   4.2s  everything holds still — let the branding breathe
 *   5.0s  engine rev (audio placeholder)
 *   5.2s  accelerates smoothly to the right
 *   5.9s  faded out → Login
 */
export const SPLASH_TIMELINE = {
  /** Headlight fades in alone, in the dark. */
  headlightIn: { at: 600, dur: 700 },
  /** Silhouette gradually materializes. */
  bikeAppear: { at: 1200, dur: 800 },
  /** Rides in from the left and eases to a stop at center (ends ≈ 3.0s). */
  ride: { at: 1600, dur: 1400 },
  /** Subtle front-suspension compression + rebound once stopped. */
  suspension: { at: 3200, dur: 520 },
  /** Headlight dims slightly once stopped. */
  headlightDim: { at: 3500, dur: 700 },
  /** Wordmark + tagline fade and rise in. */
  textIn: { at: 3800, dur: 800 },
  /** Natural hold before pulling away — no movement. */
  hold: { at: 4200, dur: 800 },
  /** Engine rev fires just before the bike pulls away. */
  engineRev: { at: 5000, dur: 0 },
  /** Accelerates smoothly off to the right; text fades in parallel. */
  exit: { at: 5200, dur: 700 },
} as const;

/** Headlight opacity levels. */
export const HEADLIGHT_OPACITY = {
  bright: 1,
  dimmed: 0.55,
} as const;

/**
 * Vertical travel of the suspension settle (points, compresses downward).
 * Deliberately small — this is a subtle fork load, not a bounce.
 */
export const SUSPENSION_DROP = 3.5;

/** Nominal motorcycle artboard size (points). */
export const BIKE_SIZE = {
  width: 260,
  height: 140,
} as const;

/** Wordmark + tagline copy. */
export const SPLASH_TEXT = {
  title: 'RideGen',
  taglineLines: ['Ride Together.', 'Ride Smarter.'],
} as const;
