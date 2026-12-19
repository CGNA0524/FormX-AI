import { BaseStateMachine } from './BaseStateMachine';
import { NormalizedLandmarks, RepCounterResult } from '../../types';
import { calculateThreePointAngle, AngleSmoother } from '../angles';

export class ShoulderPressStateMachine extends BaseStateMachine {
  private elbowSmoother = new AngleSmoother(0.4);

  private readonly RACK_THRESHOLD = 105.0;    // weights at shoulders (~80-105°)
  private readonly PRESS_TRIGGER = 118.0;
  private readonly LOCKOUT_THRESHOLD = 148.0; // overhead arms extended (>= 148°)
  private maxElbowInRep: number = 0.0;

  public update(landmarks: NormalizedLandmarks | null): RepCounterResult {
    if (!landmarks) {
      return {
        currentReps: this.reps,
        phase: this.phase,
        feedback: null,
        currentFormScore: this.currentScore,
        primaryAngle: 90,
        isRepCompleted: false,
        isPoseConfident: false,
        bodyVisibilityScore: 0,
        guidanceMessage: 'Body not visible',
      };
    }

    const leftShoulder = landmarks['left_shoulder'];
    const leftElbow = landmarks['left_elbow'];
    const leftWrist = landmarks['left_wrist'];

    const rightShoulder = landmarks['right_shoulder'];
    const rightElbow = landmarks['right_elbow'];
    const rightWrist = landmarks['right_wrist'];

    const leftAngle = calculateThreePointAngle(leftShoulder, leftElbow, leftWrist);
    const rightAngle = calculateThreePointAngle(rightShoulder, rightElbow, rightWrist);

    const activeRaw = (leftAngle !== null && rightAngle !== null)
      ? (leftAngle + rightAngle) / 2
      : (leftAngle ?? rightAngle);

    const elbowAngle = this.elbowSmoother.update(activeRaw);
    if (elbowAngle === null) {
      return {
        currentReps: this.reps,
        phase: this.phase,
        feedback: null,
        currentFormScore: this.currentScore,
        primaryAngle: 90,
        isRepCompleted: false,
        isPoseConfident: false,
        bodyVisibilityScore: 20,
        guidanceMessage: 'Keep arms & wrists visible in frame',
      };
    }

    let isRepCompleted = false;
    let feedback = null;

    switch (this.phase) {
      case 'START':
        if (elbowAngle <= this.RACK_THRESHOLD) {
          this.maxElbowInRep = 0.0;
        } else if (elbowAngle > this.PRESS_TRIGGER) {
          this.phase = 'CONCENTRIC';
          this.maxElbowInRep = elbowAngle;
        }
        break;

      case 'CONCENTRIC':
        if (elbowAngle > this.maxElbowInRep) {
          this.maxElbowInRep = elbowAngle;
        }
        if (elbowAngle >= this.LOCKOUT_THRESHOLD) {
          this.phase = 'INFLECTION';
        } else if (elbowAngle < this.RACK_THRESHOLD + 5) {
          feedback = this.createFeedback('correction', 'Press weights fully overhead without stopping early', 'elbow', elbowAngle, 6);
          this.phase = 'START';
        }
        break;

      case 'INFLECTION':
        if (elbowAngle > this.maxElbowInRep) {
          this.maxElbowInRep = elbowAngle;
        }
        if (elbowAngle < this.LOCKOUT_THRESHOLD - 15.0) {
          this.phase = 'ECCENTRIC';
        }
        break;

      case 'ECCENTRIC':
        if (elbowAngle <= this.RACK_THRESHOLD) {
          this.reps += 1;
          isRepCompleted = true;
          this.phase = 'START';

          let repScore = 100;
          if (this.maxElbowInRep < 160.0) {
            repScore -= 6;
            feedback = this.createFeedback('correction', 'Solid press! Reach full overhead extension', 'elbow', this.maxElbowInRep, 6);
          } else {
            feedback = this.createFeedback('positive', 'Clean overhead press & lockout!', 'elbow', this.maxElbowInRep, 0);
          }
          this.totalScoreAccumulator += repScore;
          this.repCountForAverage += 1;
          this.currentScore = Math.round(this.totalScoreAccumulator / this.repCountForAverage);
        }
        break;
    }

    return {
      currentReps: this.reps,
      phase: this.phase,
      feedback,
      currentFormScore: this.currentScore,
      primaryAngle: Math.round(elbowAngle),
      isRepCompleted,
      isPoseConfident: activeRaw !== null,
      bodyVisibilityScore: 92,
      guidanceMessage: this.phase === 'CONCENTRIC' ? 'Press upward...' : this.phase === 'ECCENTRIC' ? 'Lower to shoulders...' : 'Weights racked',
    };
  }
}
