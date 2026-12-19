import { BaseStateMachine } from './BaseStateMachine';
import { NormalizedLandmarks, RepCounterResult } from '../../types';
import { calculateThreePointAngle, AngleSmoother, calculateTrunkVerticalAngle } from '../angles';

export class TreadmillTracker extends BaseStateMachine {
  private kneeSmoother = new AngleSmoother(0.5);
  private strideDown = false;

  public update(landmarks: NormalizedLandmarks | null): RepCounterResult {
    if (!landmarks) {
      return {
        currentReps: this.reps,
        phase: 'INVALID',
        feedback: null,
        currentFormScore: this.currentScore,
        primaryAngle: 170,
        isRepCompleted: false,
        isPoseConfident: false,
        bodyVisibilityScore: 0,
        guidanceMessage: 'Body not visible',
      };
    }

    const shoulder = landmarks['left_shoulder'] || landmarks['right_shoulder'];
    const hip = landmarks['left_hip'] || landmarks['right_hip'];
    const knee = landmarks['left_knee'] || landmarks['right_knee'];
    const ankle = landmarks['left_ankle'] || landmarks['right_ankle'];

    const rawKnee = calculateThreePointAngle(hip, knee, ankle);
    const kneeAngle = this.kneeSmoother.update(rawKnee) ?? 165.0;
    const trunkLean = calculateTrunkVerticalAngle(shoulder, hip) ?? 8.0;

    let isRepCompleted = false;
    let feedback = null;

    if (trunkLean > 25.0) {
      feedback = this.createFeedback('correction', 'Keep chest upright; avoid leaning on rails', 'trunk', trunkLean, 4);
    }

    // Count rhythmic running/jogging strides
    if (!this.strideDown && kneeAngle <= 142.0) {
      this.strideDown = true;
      this.phase = 'CONCENTRIC';
    } else if (this.strideDown && kneeAngle >= 162.0) {
      this.strideDown = false;
      this.reps += 1;
      isRepCompleted = true;
      this.phase = 'START';
      this.totalScoreAccumulator += trunkLean <= 20 ? 98 : 88;
      this.repCountForAverage += 1;
      this.currentScore = Math.round(this.totalScoreAccumulator / this.repCountForAverage);
    }

    return {
      currentReps: this.reps,
      phase: this.phase,
      feedback,
      currentFormScore: this.currentScore,
      primaryAngle: Math.round(kneeAngle),
      secondaryAngle: Math.round(trunkLean),
      isRepCompleted,
      isPoseConfident: rawKnee !== null,
      bodyVisibilityScore: 92,
      guidanceMessage: `Strides: ${this.reps} • Upright posture`,
    };
  }

  public reset(): void {
    super.reset();
    this.strideDown = false;
  }
}
