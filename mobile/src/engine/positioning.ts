import { NormalizedLandmarks, ExerciseSlug } from '../types';

export interface PositioningGuidance {
  isReady: boolean;
  score: number; // 0 to 100
  status: 'optimal' | 'warning' | 'error';
  message: string;
  missingLandmarks: string[];
  distanceAssessment: 'too_close' | 'too_far' | 'optimal' | 'unknown';
}

/**
 * Evaluates landmark visibility, framing boundaries, and body scale
 * to determine whether the user is positioned correctly for the chosen exercise.
 */
export function evaluateCameraPositioning(
  landmarks: NormalizedLandmarks | null,
  exerciseSlug: ExerciseSlug
): PositioningGuidance {
  if (!landmarks || Object.keys(landmarks).length === 0) {
    return {
      isReady: false,
      score: 0,
      status: 'error',
      message: 'No person detected. Step into the camera view.',
      missingLandmarks: ['all'],
      distanceAssessment: 'unknown',
    };
  }

  const nose = landmarks['nose'];
  const leftShoulder = landmarks['left_shoulder'];
  const rightShoulder = landmarks['right_shoulder'];
  const leftHip = landmarks['left_hip'];
  const rightHip = landmarks['right_hip'];
  const leftKnee = landmarks['left_knee'];
  const rightKnee = landmarks['right_knee'];
  const leftAnkle = landmarks['left_ankle'];
  const rightAnkle = landmarks['right_ankle'];

  // Check required landmarks based on exercise type
  const missing: string[] = [];
  const checkVisibility = (name: string, lm: any, thresh = 0.5) => {
    if (!lm || (lm.visibility !== undefined && lm.visibility < thresh)) {
      missing.push(name);
      return false;
    }
    return true;
  };

  const hasShoulders = checkVisibility('shoulders', leftShoulder) || checkVisibility('shoulders', rightShoulder);
  const hasHips = checkVisibility('hips', leftHip) || checkVisibility('hips', rightHip);
  
  // Exercise specific checks
  if (exerciseSlug === 'squats' || exerciseSlug === 'lunges') {
    checkVisibility('knees', leftKnee);
    checkVisibility('ankles', leftAnkle);
  } else if (exerciseSlug === 'push-ups' || exerciseSlug === 'plank') {
    checkVisibility('shoulders', leftShoulder);
    checkVisibility('hips', leftHip);
    checkVisibility('ankles', leftAnkle);
  } else if (exerciseSlug === 'shoulder-press') {
    checkVisibility('wrists', landmarks['left_wrist'] || landmarks['right_wrist']);
  }

  // Calculate bounding height
  let minY = 1.0;
  let maxY = 0.0;
  let confidentLandmarksCount = 0;

  for (const key of Object.keys(landmarks)) {
    const lm = landmarks[key];
    if (lm && (lm.visibility === undefined || lm.visibility > 0.45)) {
      confidentLandmarksCount++;
      if (lm.y < minY) minY = lm.y;
      if (lm.y > maxY) maxY = lm.y;
    }
  }

  const verticalSpan = maxY - minY;
  let distanceAssessment: 'too_close' | 'too_far' | 'optimal' | 'unknown' = 'optimal';

  // Distance heuristics based on vertical bounding span in normalized camera frame [0, 1]
  if (verticalSpan > 0.94) {
    distanceAssessment = 'too_close';
  } else if (verticalSpan < 0.35) {
    distanceAssessment = 'too_far';
  }

  // Boundary clipping check
  const isClippedTop = minY < 0.05;
  const isClippedBottom = maxY > 0.96;

  let message = 'Ready to start';
  let status: 'optimal' | 'warning' | 'error' = 'optimal';
  let score = Math.min(100, Math.round((confidentLandmarksCount / 14) * 100));

  if (distanceAssessment === 'too_close' || (isClippedTop && isClippedBottom)) {
    message = 'Step back. Make sure your full body is visible.';
    status = 'warning';
    score = Math.min(score, 60);
  } else if (distanceAssessment === 'too_far') {
    message = 'Move a little closer to the camera.';
    status = 'warning';
    score = Math.min(score, 65);
  } else if (isClippedBottom && (exerciseSlug === 'squats' || exerciseSlug === 'lunges')) {
    message = 'Tilt camera down to keep your feet visible.';
    status = 'warning';
    score = Math.min(score, 70);
  } else if (missing.length > 2) {
    message = `Key joints obstructed: please ensure ${missing.slice(0, 2).join(' & ')} are visible.`;
    status = 'error';
    score = Math.min(score, 50);
  } else if (score >= 80) {
    message = 'Great positioning! Ready to start.';
    status = 'optimal';
  }

  return {
    isReady: status === 'optimal',
    score,
    status,
    message,
    missingLandmarks: missing,
    distanceAssessment,
  };
}
