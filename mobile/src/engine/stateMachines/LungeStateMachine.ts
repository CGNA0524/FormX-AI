import { BaseStateMachine } from './BaseStateMachine';
import { NormalizedLandmarks, RepCounterResult } from '../../types';
import { calculateThreePointAngle, AngleSmoother, calculateTrunkVerticalAngle } from '../angles';

export class LungeStateMachine extends BaseStateMachine {
  private frontKneeSmoother = new AngleSmoother(0.4);

  private readonly STANDING_THRESHOLD = 152.0; // degrees
  private readonly DESCENT_TRIGGER = 140.0;
  private readonly BOTTOM_LUNGE = 115.0;       // ~90-115° on front knee
  private minKneeInRep: number = 180.0;

  public update(landmarks: NormalizedLandmarks | null): RepCounterResult {
    if (!landmarks) {
      return {
        currentReps: this.reps,
        phase: this.phase,
        feedback: null,
        currentFormScore: this.currentScore,
        primaryAngle: 170,
        isRepCompleted: false,
        isPoseConfident: false,
        bodyVisibilityScore: 0,
        guidanceMessage: 'Body not visible',
      };
    }

    const leftHip = landmarks['left_hip'];
    const leftKnee = landmarks['left_knee'];
    const leftAnkle = landmarks['left_ankle'];
    const leftShoulder = landmarks['left_shoulder'];

    const rightHip = landmarks['right_hip'];
    const rightKnee = landmarks['right_knee'];
    const rightAnkle = landmarks['right_ankle'];

    const leftAngle = calculateThreePointAngle(leftHip, leftKnee, leftAnkle);
    const rightAngle = calculateThreePointAngle(rightHip, rightKnee, rightAnkle);

    // Front knee bends more deeply (lower angle)
    const activeRaw = (leftAngle !== null && rightAngle !== null)
      ? Math.min(leftAngle, rightAngle)
      : (leftAngle ?? rightAngle);

    const kneeAngle = this.frontKneeSmoother.update(activeRaw);
    if (kneeAngle === null) {
      return {
        currentReps: this.reps,
        phase: this.phase,
        feedback: null,
        currentFormScore: this.currentScore,
        primaryAngle: 170,
        isRepCompleted: false,
        isPoseConfident: false,
        bodyVisibilityScore: 20,
        guidanceMessage: 'Step back so legs & ankles are visible',
      };
    }
    const trunkAngle = calculateTrunkVerticalAngle(leftShoulder, leftHip) ?? 15.0;

    let isRepCompleted = false;
    let feedback = null;

    if (trunkAngle > 35.0) {
      feedback = this.createFeedback('correction', 'Keep your upper torso upright during lunge', 'trunk', trunkAngle, 4);
    }

    switch (this.phase) {
      case 'START':
        if (kneeAngle >= this.STANDING_THRESHOLD) {
          this.minKneeInRep = 180.0;
        } else if (kneeAngle < this.DESCENT_TRIGGER) {
          this.phase = 'ECCENTRIC';
          this.minKneeInRep = kneeAngle;
        }
        break;

      case 'ECCENTRIC':
        if (kneeAngle < this.minKneeInRep) {
          this.minKneeInRep = kneeAngle;
        }
        if (kneeAngle <= this.BOTTOM_LUNGE) {
          this.phase = 'INFLECTION';
        } else if (kneeAngle > this.STANDING_THRESHOLD - 5) {
          feedback = this.createFeedback('correction', 'Lower your hips deeper into the lunge', 'knee', kneeAngle, 5);
          this.phase = 'START';
        }
        break;

      case 'INFLECTION':
        if (kneeAngle < this.minKneeInRep) {
          this.minKneeInRep = kneeAngle;
        }
        if (kneeAngle > this.BOTTOM_LUNGE + 15.0) {
          this.phase = 'CONCENTRIC';
        }
        break;

      case 'CONCENTRIC':
        if (kneeAngle >= this.STANDING_THRESHOLD) {
          this.reps += 1;
          isRepCompleted = true;
          this.phase = 'START';

          let repScore = 100;
          if (this.minKneeInRep > 90.0) {
            repScore -= 6;
            feedback = this.createFeedback('correction', 'Solid lunge! Aim for 90° knee angle at bottom', 'knee', this.minKneeInRep, 6);
          } else {
            feedback = this.createFeedback('positive', 'Great depth and balance!', 'knee', this.minKneeInRep, 0);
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
      primaryAngle: Math.round(kneeAngle),
      secondaryAngle: Math.round(trunkAngle),
      isRepCompleted,
      isPoseConfident: activeRaw !== null,
      bodyVisibilityScore: 90,
      guidanceMessage: this.phase === 'ECCENTRIC' ? 'Drop hips down...' : this.phase === 'CONCENTRIC' ? 'Step back to standing...' : 'Stand tall',
    };
  }
}
