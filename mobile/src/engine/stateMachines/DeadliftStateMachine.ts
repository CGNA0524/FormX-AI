import { BaseStateMachine } from './BaseStateMachine';
import { NormalizedLandmarks, RepCounterResult } from '../../types';
import { calculateThreePointAngle, AngleSmoother } from '../angles';

export class DeadliftStateMachine extends BaseStateMachine {
  private hipSmoother = new AngleSmoother(0.45);

  private readonly LOCKOUT_HIP_MIN = 155.0;
  private readonly HINGE_TRIGGER = 140.0;
  private readonly BOTTOM_HINGE_MAX = 122.0;
  private minHipInRep: number = 180.0;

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

    const shoulder = landmarks['left_shoulder'] || landmarks['right_shoulder'];
    const hip = landmarks['left_hip'] || landmarks['right_hip'];
    const knee = landmarks['left_knee'] || landmarks['right_knee'];

    const rawHip = calculateThreePointAngle(shoulder, hip, knee);
    const hipAngle = this.hipSmoother.update(rawHip);
    if (hipAngle === null) {
      return {
        currentReps: this.reps,
        phase: this.phase,
        feedback: null,
        currentFormScore: this.currentScore,
        primaryAngle: 170,
        isRepCompleted: false,
        isPoseConfident: false,
        bodyVisibilityScore: 20,
        guidanceMessage: 'Keep hips & knees visible in frame',
      };
    }

    let isRepCompleted = false;
    let feedback = null;

    switch (this.phase) {
      case 'START':
        if (hipAngle >= this.LOCKOUT_HIP_MIN) {
          this.minHipInRep = 180.0;
        } else if (hipAngle < this.HINGE_TRIGGER) {
          this.phase = 'ECCENTRIC';
          this.minHipInRep = hipAngle;
        }
        break;

      case 'ECCENTRIC':
        if (hipAngle < this.minHipInRep) {
          this.minHipInRep = hipAngle;
        }
        if (hipAngle <= this.BOTTOM_HINGE_MAX) {
          this.phase = 'INFLECTION';
        } else if (hipAngle > this.LOCKOUT_HIP_MIN - 5) {
          feedback = this.createFeedback('correction', 'Hinge hips deeper with a flat neutral spine', 'hip', hipAngle, 5);
          this.phase = 'START';
        }
        break;

      case 'INFLECTION':
        if (hipAngle < this.minHipInRep) {
          this.minHipInRep = hipAngle;
        }
        if (hipAngle > this.BOTTOM_HINGE_MAX + 15.0) {
          this.phase = 'CONCENTRIC';
        }
        break;

      case 'CONCENTRIC':
        if (hipAngle >= this.LOCKOUT_HIP_MIN) {
          this.reps += 1;
          isRepCompleted = true;
          this.phase = 'START';

          const repScore = this.minHipInRep <= 105.0 ? 100 : 92;
          feedback = this.createFeedback(
            repScore === 100 ? 'positive' : 'correction',
            repScore === 100 ? 'Clean hip hinge and strong lockout!' : 'Good pull! Keep bar close to shins',
            'hip',
            this.minHipInRep,
            100 - repScore
          );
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
      primaryAngle: Math.round(hipAngle),
      isRepCompleted,
      isPoseConfident: rawHip !== null,
      bodyVisibilityScore: 92,
      guidanceMessage:
        this.phase === 'ECCENTRIC'
          ? 'Hinge hips back...'
          : this.phase === 'CONCENTRIC'
          ? 'Drive hips forward to lockout...'
          : 'Stand tall with braced core',
    };
  }
}
