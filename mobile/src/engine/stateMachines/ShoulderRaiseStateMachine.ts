import { BaseStateMachine } from './BaseStateMachine';
import { NormalizedLandmarks, RepCounterResult } from '../../types';
import { calculateThreePointAngle, AngleSmoother } from '../angles';

/**
 * Tracks shoulder abduction / flexion (Lateral Raise, Front Raise, Arnold Press, Pec Deck).
 * Measures hip -> shoulder -> elbow angle: ~15-25° at sides, ~80-95° at shoulder height.
 */
export class ShoulderRaiseStateMachine extends BaseStateMachine {
  private shoulderSmoother = new AngleSmoother(0.45);

  private readonly REST_THRESHOLD = 35.0;
  private readonly RAISE_TRIGGER = 48.0;
  private readonly PEAK_RAISE = 78.0;
  private maxAngleInRep: number = 0.0;

  public update(landmarks: NormalizedLandmarks | null): RepCounterResult {
    if (!landmarks) {
      return {
        currentReps: this.reps,
        phase: this.phase,
        feedback: null,
        currentFormScore: this.currentScore,
        primaryAngle: 20,
        isRepCompleted: false,
        isPoseConfident: false,
        bodyVisibilityScore: 0,
        guidanceMessage: 'Body not visible',
      };
    }

    const leftAngle = calculateThreePointAngle(
      landmarks['left_hip'],
      landmarks['left_shoulder'],
      landmarks['left_elbow']
    );
    const rightAngle = calculateThreePointAngle(
      landmarks['right_hip'],
      landmarks['right_shoulder'],
      landmarks['right_elbow']
    );

    const activeRaw =
      leftAngle !== null && rightAngle !== null
        ? (leftAngle + rightAngle) / 2
        : leftAngle ?? rightAngle;

    const shoulderAngle = this.shoulderSmoother.update(activeRaw) ?? 20.0;

    let isRepCompleted = false;
    let feedback = null;

    switch (this.phase) {
      case 'START':
        if (shoulderAngle <= this.REST_THRESHOLD) {
          this.maxAngleInRep = 0.0;
        } else if (shoulderAngle > this.RAISE_TRIGGER) {
          this.phase = 'CONCENTRIC';
          this.maxAngleInRep = shoulderAngle;
        }
        break;

      case 'CONCENTRIC':
        if (shoulderAngle > this.maxAngleInRep) {
          this.maxAngleInRep = shoulderAngle;
        }
        if (shoulderAngle >= this.PEAK_RAISE) {
          this.phase = 'INFLECTION';
        } else if (shoulderAngle < this.REST_THRESHOLD + 5) {
          feedback = this.createFeedback('correction', 'Raise arms up to shoulder level (90°)', 'shoulder', shoulderAngle, 6);
          this.phase = 'START';
        }
        break;

      case 'INFLECTION':
        if (shoulderAngle > this.maxAngleInRep) {
          this.maxAngleInRep = shoulderAngle;
        }
        if (shoulderAngle < this.PEAK_RAISE - 12.0) {
          this.phase = 'ECCENTRIC';
        }
        break;

      case 'ECCENTRIC':
        if (shoulderAngle <= this.REST_THRESHOLD) {
          this.reps += 1;
          isRepCompleted = true;
          this.phase = 'START';

          const repScore = this.maxAngleInRep >= 85.0 ? 100 : 92;
          feedback = this.createFeedback(
            repScore === 100 ? 'positive' : 'correction',
            repScore === 100 ? 'Clean shoulder elevation and control!' : 'Raise slightly higher to parallel',
            'shoulder',
            this.maxAngleInRep,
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
      primaryAngle: Math.round(shoulderAngle),
      isRepCompleted,
      isPoseConfident: activeRaw !== null,
      bodyVisibilityScore: 92,
      guidanceMessage:
        this.phase === 'CONCENTRIC'
          ? 'Raise smoothly to shoulder height...'
          : this.phase === 'ECCENTRIC'
          ? 'Lower under control...'
          : 'Arms at sides',
    };
  }
}
