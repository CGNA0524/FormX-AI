import { ExerciseSlug, FormFeedback } from '../types';

export interface FormScoreBreakdown {
  finalScore: number;            // 0 - 100
  rangeOfMotionScore: number;    // 0 - 100
  alignmentScore: number;        // 0 - 100
  stabilityScore: number;        // 0 - 100
  cadenceScore: number;          // 0 - 100
  explanation: string;
  deductions: Array<{ reason: string; amount: number }>;
}

export class FormScoreCalculator {
  /**
   * Computes an explainable, deterministic form score using actual measured
   * movement angles, range of motion, and logged feedback events.
   */
  public static calculate(
    slug: ExerciseSlug,
    repsCompleted: number,
    durationSeconds: number,
    feedbackLog: FormFeedback[],
    averagePrimaryAngle: number
  ): FormScoreBreakdown {
    const deductions: Array<{ reason: string; amount: number }> = [];

    let romBase = 95;
    let alignBase = 95;
    let stabilityBase = 92;
    let cadenceBase = 90;

    // 1. Analyze logged corrective feedback
    const correctiveEvents = feedbackLog.filter((f) => f.category === 'correction');
    for (const evt of correctiveEvents) {
      const deductionVal = evt.scoreDeduction || 4;
      deductions.push({
        reason: evt.message,
        amount: deductionVal,
      });

      if (evt.joint === 'knee' || evt.joint === 'elbow') {
        romBase -= deductionVal * 0.8;
      } else if (evt.joint === 'hip' || evt.joint === 'trunk') {
        alignBase -= deductionVal * 0.8;
      } else {
        stabilityBase -= deductionVal * 0.7;
      }
    }

    // 2. Exercise-specific criteria
    if (slug === 'squats') {
      if (averagePrimaryAngle > 105) {
        deductions.push({ reason: 'Average squat depth above parallel (shallow)', amount: 6 });
        romBase -= 6;
      }
    } else if (slug === 'push-ups') {
      if (averagePrimaryAngle > 95) {
        deductions.push({ reason: 'Elbow depth above 90 degrees', amount: 5 });
        romBase -= 5;
      }
    }

    // 3. Cadence and tempo stability
    if (repsCompleted > 2 && durationSeconds > 0) {
      const secondsPerRep = durationSeconds / repsCompleted;
      if (secondsPerRep < 1.2) {
        deductions.push({ reason: 'Rushed repetitions with insufficient eccentric control', amount: 5 });
        cadenceBase -= 5;
      } else if (secondsPerRep >= 1.8 && secondsPerRep <= 4.0) {
        cadenceBase = Math.min(100, cadenceBase + 5); // Ideal controlled cadence
      }
    }

    // Positive reinforcement bonus
    const positiveCount = feedbackLog.filter((f) => f.category === 'positive').length;
    if (positiveCount >= 3) {
      romBase = Math.min(100, romBase + 3);
      alignBase = Math.min(100, alignBase + 3);
    }

    // Clamp sub-scores [40, 100]
    const rom = Math.max(40, Math.min(100, Math.round(romBase)));
    const align = Math.max(40, Math.min(100, Math.round(alignBase)));
    const stability = Math.max(40, Math.min(100, Math.round(stabilityBase)));
    const cadence = Math.max(40, Math.min(100, Math.round(cadenceBase)));

    // Weighted composite score: ROM 35%, Alignment 30%, Stability 20%, Cadence 15%
    const finalScore = Math.round(rom * 0.35 + align * 0.30 + stability * 0.20 + cadence * 0.15);

    let explanation = '';
    if (finalScore >= 90) {
      explanation = 'Exceptional movement mechanics with complete joint range of motion and solid spinal alignment.';
    } else if (finalScore >= 80) {
      explanation = 'Strong repetition control and consistent tempo, with minor depth or lockout variance on later sets.';
    } else if (finalScore >= 70) {
      explanation = 'Satisfactory movement execution. Focusing on controlled eccentric descent will improve stability.';
    } else {
      explanation = 'Several joint trajectory deviations logged. Slow down repetition pace and verify camera placement.';
    }

    return {
      finalScore,
      rangeOfMotionScore: rom,
      alignmentScore: align,
      stabilityScore: stability,
      cadenceScore: cadence,
      explanation,
      deductions,
    };
  }
}
