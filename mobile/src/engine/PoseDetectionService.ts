import { NormalizedLandmarks, Landmark, ExerciseSlug } from '../types';

export interface SkeletonConnection {
  from: string;
  to: string;
}

export const SKELETON_CONNECTIONS: SkeletonConnection[] = [
  // Upper body / Torso
  { from: 'left_shoulder', to: 'right_shoulder' },
  { from: 'left_shoulder', to: 'left_hip' },
  { from: 'right_shoulder', to: 'right_hip' },
  { from: 'left_hip', to: 'right_hip' },

  // Left arm
  { from: 'left_shoulder', to: 'left_elbow' },
  { from: 'left_elbow', to: 'left_wrist' },

  // Right arm
  { from: 'right_shoulder', to: 'right_elbow' },
  { from: 'right_elbow', to: 'right_wrist' },

  // Left leg
  { from: 'left_hip', to: 'left_knee' },
  { from: 'left_knee', to: 'left_ankle' },

  // Right leg
  { from: 'right_hip', to: 'right_knee' },
  { from: 'right_knee', to: 'right_ankle' },
];

/**
 * Maps normalized coordinates [0, 1] to screen dimensions with camera mirroring support.
 */
export function mapLandmarkToScreen(
  lm: Landmark,
  screenWidth: number,
  screenHeight: number,
  isMirrored: boolean = false
): { x: number; y: number } {
  const normX = isMirrored ? 1 - lm.x : lm.x;
  return {
    x: normX * screenWidth,
    y: lm.y * screenHeight,
  };
}

/**
 * Generates deterministic landmark trajectories for testing movement cycles,
 * hysteresis thresholds, rep counting, and invalid movement rejection.
 */
export function generateTestExerciseLandmarkSequence(
  slug: ExerciseSlug,
  numReps: number = 3
): NormalizedLandmarks[] {
  const frames: NormalizedLandmarks[] = [];

  const basePose: NormalizedLandmarks = {
    nose: { x: 0.5, y: 0.15, visibility: 0.95 },
    left_shoulder: { x: 0.42, y: 0.28, visibility: 0.95 },
    right_shoulder: { x: 0.58, y: 0.28, visibility: 0.95 },
    left_elbow: { x: 0.38, y: 0.42, visibility: 0.95 },
    right_elbow: { x: 0.62, y: 0.42, visibility: 0.95 },
    left_wrist: { x: 0.36, y: 0.55, visibility: 0.95 },
    right_wrist: { x: 0.64, y: 0.55, visibility: 0.95 },
    left_hip: { x: 0.44, y: 0.52, visibility: 0.95 },
    right_hip: { x: 0.56, y: 0.52, visibility: 0.95 },
    left_knee: { x: 0.44, y: 0.72, visibility: 0.95 },
    right_knee: { x: 0.56, y: 0.72, visibility: 0.95 },
    left_ankle: { x: 0.44, y: 0.92, visibility: 0.95 },
    right_ankle: { x: 0.56, y: 0.92, visibility: 0.95 },
  };

  // Build movement cycle per exercise
  for (let r = 0; r < numReps; r++) {
    // 10 descent, 3 bottom dwell, 10 ascent, 2 top dwell
    const steps = [
      0.0, 0.1, 0.2, 0.3, 0.5, 0.7, 0.85, 0.95, 1.0, 1.0, 1.0, 1.0,
      0.9, 0.8, 0.65, 0.5, 0.3, 0.15, 0.05, 0.0, 0.0, 0.0
    ];

    for (const progress of steps) {
      const frame: NormalizedLandmarks = JSON.parse(JSON.stringify(basePose));

      if (slug === 'squats') {
        frame['left_hip'].y = 0.52 + progress * 0.18;
        frame['right_hip'].y = 0.52 + progress * 0.18;
        frame['left_knee'].x = 0.44 - progress * 0.09;
        frame['right_knee'].x = 0.56 + progress * 0.09;
        frame['left_shoulder'].y = 0.28 + progress * 0.14;
        frame['right_shoulder'].y = 0.28 + progress * 0.14;
      } else if (slug === 'push-ups') {
        frame['left_shoulder'].y = 0.28 + progress * 0.22;
        frame['right_shoulder'].y = 0.28 + progress * 0.22;
        frame['left_elbow'].x = 0.38 - progress * 0.14;
        frame['right_elbow'].x = 0.62 + progress * 0.14;
      } else if (slug === 'bicep-curls') {
        frame['left_wrist'].y = 0.55 - progress * 0.30;
        frame['right_wrist'].y = 0.55 - progress * 0.30;
      } else if (slug === 'shoulder-press') {
        // Starts racked at 0.0 (angle ~85°), presses overhead at progress 1.0 (angle ~165°)
        frame['left_wrist'].y = 0.35 - progress * 0.25;
        frame['right_wrist'].y = 0.35 - progress * 0.25;
        frame['left_elbow'].y = 0.45 - progress * 0.25;
        frame['right_elbow'].y = 0.45 - progress * 0.25;
      } else if (slug === 'lunges') {
        frame['left_knee'].x = 0.44 - progress * 0.14;
        frame['left_hip'].y = 0.52 + progress * 0.17;
      }

      frames.push(frame);
    }
  }

  return frames;
}
