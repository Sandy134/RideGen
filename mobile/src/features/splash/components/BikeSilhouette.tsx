import Svg, { Circle, G, Path } from 'react-native-svg';

import { BIKE_SIZE, SPLASH_COLORS } from '@/features/splash/constants';

type BikeSilhouetteProps = {
  width?: number;
  height?: number;
  color?: string;
};

/**
 * Original vector silhouette of a generic *premium adventure* motorcycle.
 *
 * This artwork is drawn from scratch and is deliberately NOT based on any real
 * manufacturer, model, trade dress, or logo. It is composed only of generic
 * ADV-segment cues chosen so the profile reads instantly as a big, capable
 * touring bike rather than a bicycle, sport bike, or cruiser:
 *
 *   - a large front wheel with a slightly smaller rear wheel
 *   - long, visible telescopic front forks (long-travel suspension)
 *   - high ground clearance — the engine mass floats well above the axles
 *   - a high, forward "beak" adventure nose over the front wheel
 *   - a tall windscreen and a raised, upright handlebar
 *   - a large, muscular fuel tank flowing into a long flat touring seat
 *   - a short tail carrying a flat rear luggage rack
 *
 * The forms are built from smooth curves and solid fills (no thin single-line
 * "frame"), which is what sells the premium, heavyweight ADV stance.
 *
 * Artboard: 260 x 140, viewBox 0 0 260 140. The bike faces right (its travel
 * direction): front wheel, beak, windscreen and headlight are on the right;
 * the seat, tail and luggage rack are on the left.
 */
export function BikeSilhouette({
  width = BIKE_SIZE.width,
  height = BIKE_SIZE.height,
  color = SPLASH_COLORS.bike,
}: BikeSilhouetteProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 260 140" fill="none">
      {/* ---- Wheels ------------------------------------------------------
          Both sit on the same ground line (y ≈ 126). The front wheel (right)
          is noticeably larger than the rear — a core ADV proportion. Thick
          strokes read as chunky dual-sport tyres. */}
      <Circle cx="54" cy="98" r="27" stroke={color} strokeWidth={11} />
      <Circle cx="206" cy="94" r="31" stroke={color} strokeWidth={11} />

      {/* ---- Long-travel front suspension --------------------------------
          Twin fork line from the steering head down to the front hub. Long and
          raked to signal off-road travel and high clearance. */}
      <Path
        d="M172 50 L206 94"
        stroke={color}
        strokeWidth={10}
        strokeLinecap="round"
      />

      {/* ---- Engine / belly mass ----------------------------------------
          A solid block bridging the wheels, held HIGH above the axles so a
          clear gap of ground clearance shows beneath it. */}
      <Path
        d="M64 92
           L80 74
           L150 74
           Q168 74 176 82
           L172 92
           L150 96
           L96 96
           Z"
        fill={color}
      />

      {/* ---- Body: tail → flat seat → large fuel tank -------------------
          One flowing mass. Flat touring seat runs level, then swells up and
          forward into a big muscular tank that drops to the steering head. */}
      <Path
        d="M40 66
           L112 62
           Q120 62 126 58
           Q140 44 164 48
           Q176 50 178 62
           L176 74
           L150 72
           L82 72
           L40 74
           Z"
        fill={color}
      />

      {/* ---- Short tail with flat rear luggage rack ---------------------
          Stubby tail; a flat rack platform sits on two short struts over it. */}
      <G stroke={color} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M28 58 L74 56" strokeWidth={7} />
        <Path d="M36 59 L44 66" strokeWidth={5} />
        <Path d="M64 57 L58 66" strokeWidth={5} />
      </G>

      {/* ---- High "beak" adventure nose ---------------------------------
          A raised, forward-thrusting fender arcing high over the front wheel —
          the signature ADV beak, well clear of the tyre. */}
      <Path
        d="M164 66 Q198 52 236 58"
        stroke={color}
        strokeWidth={12}
        strokeLinecap="round"
      />

      {/* ---- Tall windscreen --------------------------------------------
          Rises high off the front cowl and leans slightly back over the bars. */}
      <Path
        d="M176 50
           Q182 46 190 24
           Q191 20 197 20
           L206 22
           Q200 40 188 54
           Z"
        fill={color}
      />

      {/* ---- Upright, raised handlebar ----------------------------------
          Tall riser up from the triple clamp with the grip swept back toward
          the rider — the commanding, upright ADV riding posture. */}
      <G stroke={color} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M174 50 L166 34" strokeWidth={8} />
        <Path d="M152 36 Q160 32 172 34" strokeWidth={7} />
      </G>

      {/* ---- Headlight cowl block at the front --------------------------- */}
      <Path
        d="M170 50
           Q168 58 172 66
           L184 64
           Q186 56 182 48
           Z"
        fill={color}
      />
    </Svg>
  );
}
