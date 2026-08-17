import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { SPLASH_COLORS } from '@/features/splash/constants';

type HeadlightProps = {
  width?: number;
  height?: number;
  color?: string;
};

/**
 * Warm headlight illumination for the splash.
 *
 * Two stacked, fully-feathered radial glows — no solid shapes, no hard edges:
 *
 *   1. A small, warmer *source* glow that sits on the headlight lens at the
 *      front of the bike (left side of this artboard, local ≈ (56, 68)).
 *   2. A wide, very soft *beam* that projects diagonally forward-right and a
 *      touch downward (toward the road), spreading as it goes.
 *
 * Both fills fade to full transparency well before their geometric ellipse
 * boundary, so the light dissolves into the dark background instead of drawing
 * a visible ellipse. Opacities are deliberately low — a subtle warm wash, not a
 * flashlight or searchlight.
 *
 * The artboard is anchored so the *source* lands on the bike's front lamp; the
 * beam then extends ~120-160px past the front of the motorcycle. Its opacity is
 * animated by the parent (fades in, then dims once the bike stops).
 *
 * Artboard: 300 x 160, viewBox 0 0 300 160. The bike faces right, so "forward"
 * (the beam direction) is to the right and slightly down.
 */
export function Headlight({
  width = 300,
  height = 160,
  color = SPLASH_COLORS.headlight,
}: HeadlightProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 300 160" fill="none">
      <Defs>
        {/* Compact glow at the lens — warmest point, still gentle. */}
        <RadialGradient id="hl-source" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor={color} stopOpacity={0.5} />
          <Stop offset="45%" stopColor={color} stopOpacity={0.2} />
          <Stop offset="100%" stopColor={color} stopOpacity={0} />
        </RadialGradient>

        {/* Forward beam. Focal point pulled toward the source (left) so the
            light is brightest near the lens and fades as it reaches out, giving
            a cone-like falloff. Low opacity + early fade = heavily feathered. */}
        <RadialGradient id="hl-beam" cx="50%" cy="50%" r="50%" fx="18%" fy="42%">
          <Stop offset="0%" stopColor={color} stopOpacity={0.16} />
          <Stop offset="40%" stopColor={color} stopOpacity={0.08} />
          <Stop offset="100%" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>

      {/* Beam: an elongated, rotated radial glow. Rotating the long axis ~14°
          tips the far end downward so the light rakes forward-right toward the
          road. The fill is transparent by the boundary, so no hard ellipse. */}
      <Ellipse cx="170" cy="90" rx="135" ry="46" fill="url(#hl-beam)" transform="rotate(14 170 90)" />

      {/* Source glow on the headlight lens at the front of the bike. */}
      <Ellipse cx="56" cy="68" rx="34" ry="30" fill="url(#hl-source)" />
    </Svg>
  );
}
