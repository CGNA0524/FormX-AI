import { BaseStateMachine } from './BaseStateMachine';
import { NormalizedLandmarks, RepCounterResult } from '../../types';
import { calculateThreePointAngle, AngleSmoother } from '../angles';

export class BicepCurlStateMachine extends BaseStateMachine {
  private elbowSmoother = new AngleSmoother(0.4);

  private readonly EXTENSION_THRESHOLD = 145.0; // degrees
  private readonly CURL_START_TRIGGER = 132.0;
  private readonly PEAK_CONTRACTION = 75.0;     // degrees
  private minAngleInRep: number = 180.0;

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

    // Determine arm with highest landmark confidence
    const leftShoulder = landmarks['left_shoulder'];
    const leftElbow = landmarks['left_elbow'];
    const leftWrist = landmarks['left_wrist'];

    const rightShoulder = landmarks['right_shoulder'];
    const rightElbow = landmarks['right_elbow'];
    const rightWrist = landmarks['right_wrist'];

    const rawLeft = calculateThreePointAngle(leftShoulder, leftElbow, leftWrist);
    const rawRight = calculateThreePointAngle(rightShoulder, rightElbow, rightWrist);

    const activeRaw = rawLeft ?? rawRight;
    const elbowAngle = this.elbowSmoother.update(activeRaw);
    if (elbowAngle === null) {
      return {
        currentReps: this.reps,
        phase: this.phase,
        feedback: null,
        currentFormScore: this.currentScore,
        primaryAngle: 160,
        isRepCompleted: false,
        isPoseConfident: false,
        bodyVisibilityScore: 20,
        guidanceMessage: 'Keep arms & elbows visible in frame',
      };
    }

    let isRepCompleted = false;
    let feedback = null;

    switch (this.phase) {
      case 'START':
        if (elbowAngle >= this.EXTENSION_THRESHOLD) {
          this.minAngleInRep = 180.0;
        } else if (elbowAngle < this.CURL_START_TRIGGER) {
          this.phase = 'CONCENTRIC';
          this.minAngleInRep = elbowAngle;
        }
        break;

      case 'CONCENTRIC':
        if (elbowAngle < this.minAngleInRep) {
          this.minAngleInRep = elbowAngle;
        }
        if (elbowAngle <= this.PEAK_CONTRACTION) {
          this.phase = 'INFLECTION';
        } else if (elbowAngle > this.EXTENSION_THRESHOLD - 10) {
          feedback = this.createFeedback('correction', 'Curl all the way up to shoulder level', 'elbow', elbowAngle, 6);
          this.phase = 'START';
        }
        break;

      case 'INFLECTION':
        if (elbowAngle < this.minAngleInRep) {
          this.minAngleInRep = elbowAngle;
        }
        if (elbowAngle > this.PEAK_CONTRACTION + 20.0) {
          this.phase = 'ECCENTRIC';
        }
        break;

      case 'ECCENTRIC':
        if (elbowAngle >= this.EXTENSION_THRESHOLD) {
          this.reps += 1;
          isRepCompleted = true;
          this.phase = 'START';

          let repScore = 100;
          if (this.minAngleInRep > 55.0) {
            repScore -= 6;
            feedback = this.createFeedback('correction', 'Complete full squeeze at top of curl', 'elbow', this.minAngleInRep, 6);
          } else {
            feedback = this.createFeedback('positive', 'Great peak contraction and extension!', 'elbow', this.minAngleInRep, 0);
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
      guidanceMessage: this.phase === 'CONCENTRIC' ? 'Squeeze bicep upward...' : this.phase === 'ECCENTRIC' ? 'Lower weight slowly...' : 'Arm extended',
    };
  }
}
