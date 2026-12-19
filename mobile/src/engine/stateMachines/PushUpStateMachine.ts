import { BaseStateMachine } from './BaseStateMachine';
import { NormalizedLandmarks, RepCounterResult } from '../../types';
import { calculateThreePointAngle, AngleSmoother } from '../angles';

export class PushUpStateMachine extends BaseStateMachine {
  private elbowSmoother = new AngleSmoother(0.4);
  private bodyLineSmoother = new AngleSmoother(0.4);

  private readonly PLANK_LOCKOUT = 150.0; // degrees
  private readonly LOWERING_TRIGGER = 138.0;
  private readonly BOTTOM_DEPTH = 108.0;   // bottom elbow flexion
  private minElbowInRep: number = 180.0;

  public update(landmarks: NormalizedLandmarks | null): RepCounterResult {
    if (!landmarks) {
      return {
        currentReps: this.reps,
        phase: this.phase,
        feedback: null,
        currentFormScore: this.currentScore,
        primaryAngle: 160,
        isRepCompleted: false,
        isPoseConfident: false,
        bodyVisibilityScore: 0,
        guidanceMessage: 'Body not visible',
      };
    }

    const shoulder = landmarks['left_shoulder'] || landmarks['right_shoulder'];
    const elbow = landmarks['left_elbow'] || landmarks['right_elbow'];
    const wrist = landmarks['left_wrist'] || landmarks['right_wrist'];
    const hip = landmarks['left_hip'] || landmarks['right_hip'];
    const ankle = landmarks['left_ankle'] || landmarks['right_ankle'];

    const rawElbow = calculateThreePointAngle(shoulder, elbow, wrist);
    const rawBodyLine = calculateThreePointAngle(shoulder, hip, ankle); // straight plank ~165-180°

    const smoothedElbow = this.elbowSmoother.update(rawElbow);
    if (smoothedElbow === null) {
      return {
        currentReps: this.reps,
        phase: this.phase,
        feedback: null,
        currentFormScore: this.currentScore,
        primaryAngle: 160,
        isRepCompleted: false,
        isPoseConfident: false,
        bodyVisibilityScore: 20,
        guidanceMessage: 'Ensure shoulders, elbows & wrists are visible',
      };
    }
    const smoothedBodyLine = this.bodyLineSmoother.update(rawBodyLine) ?? 170.0;

    let isRepCompleted = false;
    let feedback = null;

    // Posture check: hip sagging or piking
    if (smoothedBodyLine < 145.0) {
      feedback = this.createFeedback('correction', 'Maintain rigid body plank; avoid hip sag', 'hip', smoothedBodyLine, 5);
    }

    switch (this.phase) {
      case 'START':
        if (smoothedElbow >= this.PLANK_LOCKOUT) {
          this.minElbowInRep = 180.0;
        } else if (smoothedElbow < this.LOWERING_TRIGGER) {
          this.phase = 'ECCENTRIC';
          this.minElbowInRep = smoothedElbow;
        }
        break;

      case 'ECCENTRIC':
        if (smoothedElbow < this.minElbowInRep) {
          this.minElbowInRep = smoothedElbow;
        }

        if (smoothedElbow <= this.BOTTOM_DEPTH) {
          this.phase = 'INFLECTION';
        } else if (smoothedElbow > this.PLANK_LOCKOUT - 5) {
          feedback = this.createFeedback('correction', 'Lower chest closer to the floor', 'elbow', smoothedElbow, 6);
          this.phase = 'START';
        }
        break;

      case 'INFLECTION':
        if (smoothedElbow < this.minElbowInRep) {
          this.minElbowInRep = smoothedElbow;
        }
        if (smoothedElbow > this.BOTTOM_DEPTH + 15.0) {
          this.phase = 'CONCENTRIC';
        }
        break;

      case 'CONCENTRIC':
        if (smoothedElbow >= this.PLANK_LOCKOUT) {
          this.reps += 1;
          isRepCompleted = true;
          this.phase = 'START';

          let repScore = 100;
          if (this.minElbowInRep > 85.0) {
            repScore -= 7;
            feedback = this.createFeedback('correction', 'Good rep! Lower just a bit further for full 90°', 'elbow', this.minElbowInRep, 7);
          } else {
            feedback = this.createFeedback('positive', 'Strong push-up and lockout!', 'elbow', this.minElbowInRep, 0);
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
      primaryAngle: Math.round(smoothedElbow),
      secondaryAngle: Math.round(smoothedBodyLine),
      isRepCompleted,
      isPoseConfident: rawElbow !== null,
      bodyVisibilityScore: 90,
      guidanceMessage: this.phase === 'ECCENTRIC' ? 'Lower chest down...' : this.phase === 'CONCENTRIC' ? 'Push through palms...' : 'Plank ready',
    };
  }
}
