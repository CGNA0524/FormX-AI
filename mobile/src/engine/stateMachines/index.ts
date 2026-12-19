import { ExerciseSlug } from '../../types';
import { BaseStateMachine } from './BaseStateMachine';
import { SquatStateMachine } from './SquatStateMachine';
import { PushUpStateMachine } from './PushUpStateMachine';
import { BicepCurlStateMachine } from './BicepCurlStateMachine';
import { LungeStateMachine } from './LungeStateMachine';
import { ShoulderPressStateMachine } from './ShoulderPressStateMachine';
import { PlankTracker } from './PlankTracker';
import { DeadliftStateMachine } from './DeadliftStateMachine';
import { TreadmillTracker } from './TreadmillTracker';
import { ShoulderRaiseStateMachine } from './ShoulderRaiseStateMachine';

export function createStateMachine(slug: ExerciseSlug): BaseStateMachine {
  switch (slug) {
    // Knee-flexion lower body patterns
    case 'squats':
    case 'leg-press-machine':
    case 'barbell-squat':
    case 'dumbbell-goblet-squat':
    case 'leg-extension-machine':
    case 'leg-curl-machine':
    case 'dumbbell-calf-raise':
      return new SquatStateMachine();

    // Horizontal / vertical pressing & dips
    case 'push-ups':
    case 'chest-press-machine':
    case 'barbell-bench-press':
    case 'dumbbell-bench-press':
    case 'incline-dumbbell-press':
    case 'incline-barbell-press':
    case 'parallel-bar-dips':
    case 'tricep-pushdown-cable':
    case 'dumbbell-tricep-extension':
    case 'barbell-skull-crusher':
      return new PushUpStateMachine();

    // Pulling & elbow flexion (curls, rows, pulldowns)
    case 'bicep-curls':
    case 'lat-pulldown':
    case 'cable-seated-row':
    case 'barbell-curl':
    case 'hammer-curl':
    case 'concentration-curl':
    case 'one-arm-dumbbell-row':
    case 'barbell-bent-over-row':
    case 'pull-ups':
    case 'cable-face-pull':
      return new BicepCurlStateMachine();

    // Unilateral leg patterns
    case 'lunges':
      return new LungeStateMachine();

    // Overhead pressing
    case 'shoulder-press':
    case 'machine-shoulder-press':
    case 'barbell-overhead-press':
    case 'arnold-press':
      return new ShoulderPressStateMachine();

    // Shoulder abduction / flexion / chest fly
    case 'dumbbell-lateral-raise':
    case 'dumbbell-front-raise':
    case 'machine-lateral-raise':
    case 'dumbbell-chest-fly':
    case 'pec-deck-fly':
      return new ShoulderRaiseStateMachine();

    // Hip hinge patterns
    case 'barbell-deadlift':
    case 'dumbbell-romanian-deadlift':
    case 'barbell-romanian-deadlift':
    case 'barbell-hip-thrust':
    case 'glute-bridges':
    case 'ab-crunch-machine':
      return new DeadliftStateMachine();

    // Isometric & Cardio
    case 'plank':
      return new PlankTracker();
    case 'treadmill-run':
      return new TreadmillTracker();

    default:
      return new SquatStateMachine();
  }
}

export {
  BaseStateMachine,
  SquatStateMachine,
  PushUpStateMachine,
  BicepCurlStateMachine,
  LungeStateMachine,
  ShoulderPressStateMachine,
  PlankTracker,
  DeadliftStateMachine,
  TreadmillTracker,
  ShoulderRaiseStateMachine,
};
