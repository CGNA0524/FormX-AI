import { NormalizedLandmarks, RepCounterResult, MovementPhase, FormFeedback } from '../../types';

export abstract class BaseStateMachine {
  protected reps: number = 0;
  protected phase: MovementPhase = 'START';
  protected lastFeedbackTime: number = 0;
  protected feedbackCooldownMs: number = 2200; // prevent noisy rapid feedback spam
  protected currentScore: number = 100;
  protected totalScoreAccumulator: number = 0;
  protected repCountForAverage: number = 0;
  protected feedbackLog: FormFeedback[] = [];

  public abstract update(landmarks: NormalizedLandmarks | null): RepCounterResult;

  public reset(): void {
    this.reps = 0;
    this.phase = 'START';
    this.lastFeedbackTime = 0;
    this.currentScore = 100;
    this.totalScoreAccumulator = 0;
    this.repCountForAverage = 0;
    this.feedbackLog = [];
  }

  public getReps(): number {
    return this.reps;
  }

  public getAverageScore(): number {
    if (this.repCountForAverage === 0) return 90.0;
    return Math.round((this.totalScoreAccumulator / this.repCountForAverage) * 10) / 10;
  }

  public getFeedbackLog(): FormFeedback[] {
    return this.feedbackLog;
  }

  protected createFeedback(
    category: 'positive' | 'correction' | 'positioning' | 'tracking',
    message: string,
    joint?: string,
    measuredAngle?: number,
    deduction: number = 0
  ): FormFeedback | null {
    const now = Date.now();
    if (now - this.lastFeedbackTime < this.feedbackCooldownMs) {
      return null;
    }
    this.lastFeedbackTime = now;
    const fb: FormFeedback = {
      category,
      message,
      joint,
      measuredAngle,
      scoreDeduction: deduction,
      timestamp: now,
    };
    this.feedbackLog.push(fb);
    this.currentScore = Math.max(50, Math.min(100, this.currentScore - deduction));
    return fb;
  }
}
