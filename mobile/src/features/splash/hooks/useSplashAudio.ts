import { useEffect } from 'react';
import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
} from 'expo-audio';

import { SPLASH_TIMELINE } from '@/features/splash/constants';

// Bundled engine audio. require() is resolved by Metro at build time; the guards
// below still cover the runtime case where a player fails to initialize, so a
// missing or unreadable file can never crash the splash.
const IDLE_SOURCE = require('../../../../assets/audio/engine_idle.mp3');
const REV_SOURCE = require('../../../../assets/audio/engine_rev.mp3');

// Cruising volumes and idle fade envelopes.
const IDLE_VOLUME = 0.5;
const REV_VOLUME = 0.9;
const IDLE_FADE_IN_MS = 250;
const IDLE_FADE_OUT_MS = 200;

// The rev leads the exit motion: it starts this many ms before the bike begins
// accelerating away, so the sound is already playing as the bike pulls out.
const REV_LEAD_MS = 150;

// Safety net: if the rev's `didJustFinish` never arrives (playback error, file
// truncated), treat it as finished after this long so the splash can't hang.
const REV_MAX_MS = 8000;

type UseSplashAudioOptions = {
  /**
   * Invoked exactly once, after BOTH the exit animation has completed AND the
   * rev has finished playing (or after safe fallbacks if audio is unavailable).
   * This is the splash's navigation trigger — audio owns it so navigation never
   * happens while the bike is still on screen or a sound is still playing.
   */
  onFinish: () => void;
};

/**
 * Owns the entire splash audio lifecycle in one dedicated hook, and gates
 * navigation on it. Everything is scheduled off SPLASH_TIMELINE so the hook
 * never touches the animation code.
 *
 * Timeline (only ONE engine sound is ever audible at a time):
 *
 *   ride.at              → idle engine starts, loops, fades in to 0.50
 *   exit.at − 150 − 200  → idle begins fading out (200ms)
 *   exit.at − 150        → idle is hard-stopped, THEN the rev starts (0.90),
 *                          leading the exit motion by 150ms
 *   exit.at              → bike begins accelerating away (rev already playing)
 *   exit.at + exit.dur   → exit animation complete
 *   rev didJustFinish    → rev finished
 *   both of the last two → onFinish() fires → navigation
 *
 * On unmount (normal hand-off to Login, or an early exit) every timer, the
 * status listener and both players are torn down synchronously — so audio stops
 * and unloads immediately and nothing can play after navigation.
 */
export function useSplashAudio({ onFinish }: UseSplashAudioOptions): void {
  useEffect(() => {
    const t = SPLASH_TIMELINE;

    // Rev leads the exit; navigation waits for the exit motion to fully finish.
    const revStartAt = t.exit.at - REV_LEAD_MS;
    const exitDoneAt = t.exit.at + t.exit.dur;

    let idle: AudioPlayer | null = null;
    let rev: AudioPlayer | null = null;
    let statusSub: { remove(): void } | null = null;
    let disposed = false;
    let navigated = false;

    // Navigation requires BOTH of these to become true (requirement 5).
    let exitAnimDone = false;
    let revDone = false;

    let rideTimer: ReturnType<typeof setTimeout> | null = null;
    let fadeOutTimer: ReturnType<typeof setTimeout> | null = null;
    let revTimer: ReturnType<typeof setTimeout> | null = null;
    let exitDoneTimer: ReturnType<typeof setTimeout> | null = null;
    let revFallbackTimer: ReturnType<typeof setTimeout> | null = null;
    let fadeInterval: ReturnType<typeof setInterval> | null = null;

    const clearFade = () => {
      if (fadeInterval != null) {
        clearInterval(fadeInterval);
        fadeInterval = null;
      }
    };

    // expo-audio has no native fade, so ramp `volume` linearly. Idle fade-in and
    // fade-out never overlap in time, so one interval is enough.
    const fade = (player: AudioPlayer, from: number, to: number, durationMs: number) => {
      clearFade();
      const steps = Math.max(1, Math.round(durationMs / 16));
      let step = 0;
      try {
        player.volume = from;
      } catch {}
      fadeInterval = setInterval(() => {
        if (disposed) {
          clearFade();
          return;
        }
        step += 1;
        try {
          player.volume = Math.max(0, Math.min(1, from + (to - from) * (step / steps)));
        } catch {}
        if (step >= steps) clearFade();
      }, 16);
    };

    // Force the idle fully silent and paused. Synchronous, so it is guaranteed
    // complete before the rev is started — the two never overlap.
    const stopIdleNow = () => {
      clearFade();
      if (!idle) return;
      try {
        idle.volume = 0;
        idle.pause();
      } catch {}
    };

    // The single navigation trigger. Fires only once both the exit animation and
    // the rev have finished; idempotent and disposed-guarded.
    const navigateWhenReady = () => {
      if (navigated || disposed) return;
      if (!exitAnimDone || !revDone) return;
      navigated = true;
      onFinish();
    };

    // Play through the silent switch so the engine is audible during the splash.
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});

    try {
      idle = createAudioPlayer(IDLE_SOURCE);
      idle.loop = true;
      idle.volume = 0;
    } catch {
      idle = null;
    }
    try {
      rev = createAudioPlayer(REV_SOURCE);
      rev.loop = false;
      rev.volume = REV_VOLUME;
      // The rev is finished the moment it reports didJustFinish.
      statusSub = rev.addListener('playbackStatusUpdate', (status) => {
        if (status.didJustFinish) {
          revDone = true;
          navigateWhenReady();
        }
      });
    } catch {
      rev = null;
    }

    // Idle engine spins up as the bike rides in, fading to cruising volume.
    rideTimer = setTimeout(() => {
      if (disposed || !idle) return;
      try {
        idle.play();
      } catch {}
      fade(idle, 0, IDLE_VOLUME, IDLE_FADE_IN_MS);
    }, t.ride.at);

    // Idle fades out over the 200ms leading up to the rev start (not the exit),
    // so it is fully silent before the rev begins.
    fadeOutTimer = setTimeout(() => {
      if (disposed || !idle) return;
      fade(idle, idle.volume, 0, IDLE_FADE_OUT_MS);
    }, revStartAt - IDLE_FADE_OUT_MS);

    // 150ms before the exit: hard-stop the idle and start the rev immediately.
    // No awaited seek — a fresh one-shot player is already at position 0, so
    // play() takes effect synchronously and the rev is audible before the bike
    // starts accelerating.
    revTimer = setTimeout(() => {
      if (disposed) return;
      stopIdleNow();
      if (!rev) {
        // No rev available: consider it "finished" so navigation can proceed
        // once the exit animation completes.
        revDone = true;
        navigateWhenReady();
        return;
      }
      try {
        rev.volume = REV_VOLUME;
        rev.play();
      } catch {
        revDone = true;
        navigateWhenReady();
        return;
      }
      // Fallback in case didJustFinish never arrives — never cuts the audio, it
      // only unblocks navigation well after the rev would normally have ended.
      revFallbackTimer = setTimeout(() => {
        revDone = true;
        navigateWhenReady();
      }, REV_MAX_MS);
    }, revStartAt);

    // The exit animation completes exit.dur after it begins. Derived from the
    // timeline so the animation code is never touched.
    exitDoneTimer = setTimeout(() => {
      exitAnimDone = true;
      navigateWhenReady();
    }, exitDoneAt);

    // Runs on unmount — the hand-off to Login, or an early exit. Stops and
    // unloads everything synchronously so no audio survives navigation.
    return () => {
      disposed = true;
      clearFade();
      [
        rideTimer,
        fadeOutTimer,
        revTimer,
        exitDoneTimer,
        revFallbackTimer,
      ].forEach((timer) => {
        if (timer != null) clearTimeout(timer);
      });
      statusSub?.remove();
      statusSub = null;
      try {
        idle?.remove();
      } catch {}
      try {
        rev?.remove();
      } catch {}
      idle = null;
      rev = null;
    };
  }, [onFinish]);
}
