import { BaseStateMachine } from './BaseStateMachine';
import { NormalizedLandmarks, RepCounterResult } from '../../types';
import { calculateThreePointAngle, AngleSmoother } from '../angles';

export class PlankTracker extends BaseStateMachine {
  private bodyLineSmoother = new AngleSmoother(0.4);
  private holdStartTimestamp: number = 0;
  private totalHoldSeconds: number = 0;
  private isHolding: boolean = false;

  public update(landmarks: NormalizedLandmarks | null): RepCounterResult {
    if (!landmarks) {
      this.isHolding = false;
      return {
        currentReps: Math.floor(this.totalHoldSeconds),
        phase: 'INVALID',
        feedback: null,
        currentFormScore: this.currentScore,
        primaryAngle: 0,
        isRepCompleted: false,
        isPoseConfident: false,
        bodyVisibilityScore: 0,
        guidanceMessage: 'Body not visible',
      };
    }

    const shoulder = landmarks['left_shoulder'] || landmarks['right_shoulder'];
    const hip = landmarks['left_hip'] || landmarks['right_hip'];
    const ankle = landmarks['left_ankle'] || landmarks['right_ankle'];

    const rawLine = calculateThreePointAngle(shoulder, hip, ankle);
    const bodyLine = this.bodyLineSmoother.update(rawLine) ?? 170.0;

    const now = Date.now();
    let feedback = null;

    // Ideal plank alignment: 160° to 180°
    const isWellAligned = bodyLine >= 155.0 && bodyLine <= 185.0;

    if (bodyLine < 145.0) {
      feedback = this.createFeedback('correction', 'Hips sagging! Tighten core and squeeze glutes', 'hip', bodyLine, 4);
    } else if (bodyLine > 195.0) {
      feedback = this.createFeedback('correction', 'Hips too high! Lower hips to shoulder line', 'hip', bodyLine, 4);
    }

    if (isWellAligned) {
      if (!this.isHolding) {
        this.isHolding = true;
        this.holdStartTimestamp = now;
      } else {
        const delta = (now - this.holdStartTimestamp) / 1000;
        this.totalHoldSeconds += delta;
        this.holdStartTimestamp = now;
      }
      this.phase = 'INFLECTION';
    } else {
      this.isHolding = false;
      this.holdStartTimestamp = now;
      this.phase = 'START';
    }

    const holdSecondsInt = Math.floor(this.totalHoldSeconds);

    return {
      currentReps: holdSecondsInt, // for plank, reps represents hold duration in seconds
      phase: this.phase,
      feedback,
      currentFormScore: this.currentScore,
      primaryAngle: Math.round(bodyLine),
      isRepCompleted: false,
      isPoseConfident: rawLine !== null,
      bodyVisibilityScore: 92,
      guidanceMessage: isWellAligned ? `Holding plank: ${holdSecondsInt}s` : 'Adjust hips into straight line',
    };
  }

  public reset(): void {
    super.reset();
    this.totalHoldSeconds = 0;
    this.isHolding = false;
    this.holdStartTimestamp = 0;
  }
}
