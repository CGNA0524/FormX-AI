import { BaseStateMachine } from './BaseStateMachine';
import { NormalizedLandmarks, RepCounterResult } from '../../types';
import { calculateThreePointAngle, AngleSmoother, calculateTrunkVerticalAngle } from '../angles';

export class SquatStateMachine extends BaseStateMachine {
  private leftKneeSmoother = new AngleSmoother(0.5);
  private rightKneeSmoother = new AngleSmoother(0.5);
  private leftHipSmoother = new AngleSmoother(0.5);
  
  // Hysteresis thresholds calibrated for real 2D phone camera views
  private readonly STANDING_THRESHOLD = 152.0; // degrees
  private readonly DESCENT_TRIGGER = 142.0;
  private readonly BOTTOM_THRESHOLD = 128.0;   // bottom squat inflection
  private minDepthReachedInRep: number = 180.0;
  private repStartTime: number = 0;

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

    const rawLeftKnee = calculateThreePointAngle(leftHip, leftKnee, leftAnkle);
    const rawRightKnee = calculateThreePointAngle(rightHip, rightKnee, rightAnkle);

    const smoothedLeft = this.leftKneeSmoother.update(rawLeftKnee);
    const smoothedRight = this.rightKneeSmoother.update(rawRightKnee);

    const activeAngle = smoothedLeft ?? smoothedRight;
    if (activeAngle === null) {
      return {
        currentReps: this.reps,
        phase: this.phase,
        feedback: null,
        currentFormScore: this.currentScore,
        primaryAngle: 170,
        isRepCompleted: false,
        isPoseConfident: false,
        bodyVisibilityScore: 20,
        guidanceMessage: 'Step back so knees & ankles are visible',
      };
    }

    const kneeAngle = activeAngle;
    const hipAngle = calculateThreePointAngle(leftShoulder, leftHip, leftKnee) ?? 170.0;
    const trunkLean = calculateTrunkVerticalAngle(leftShoulder, leftHip) ?? 15.0;

    let isRepCompleted = false;
    let feedback = null;

    switch (this.phase) {
      case 'START':
        if (kneeAngle >= this.STANDING_THRESHOLD) {
          this.minDepthReachedInRep = 180.0;
        } else if (kneeAngle < this.DESCENT_TRIGGER) {
          this.phase = 'ECCENTRIC';
          this.repStartTime = Date.now();
          this.minDepthReachedInRep = kneeAngle;
        }
        break;

      case 'ECCENTRIC':
        if (kneeAngle < this.minDepthReachedInRep) {
          this.minDepthReachedInRep = kneeAngle;
        }

        // Check if reaching bottom inflection depth
        if (kneeAngle <= this.BOTTOM_THRESHOLD) {
          this.phase = 'INFLECTION';
        } else if (kneeAngle > this.STANDING_THRESHOLD - 5) {
          // User aborted early without reaching depth
          feedback = this.createFeedback('correction', 'Squat deeper for full repetition', 'knee', kneeAngle, 5);
          this.phase = 'START';
        }
        break;

      case 'INFLECTION':
        if (kneeAngle < this.minDepthReachedInRep) {
          this.minDepthReachedInRep = kneeAngle;
        }

        // Check trunk lean at bottom
        if (trunkLean > 45.0) {
          feedback = this.createFeedback('correction', 'Keep chest lifted and upright', 'trunk', trunkLean, 4);
        }

        // Transition to ascent
        if (kneeAngle > this.BOTTOM_THRESHOLD + 8.0) {
          this.phase = 'CONCENTRIC';
        }
        break;

      case 'CONCENTRIC':
        if (kneeAngle >= this.STANDING_THRESHOLD) {
          // Completed repetition!
          this.reps += 1;
          isRepCompleted = true;
          this.phase = 'START';

          // Score and feedback for this completed rep
          let repScore = 100;
          if (this.minDepthReachedInRep > 112.0) {
            repScore -= 6;
            feedback = this.createFeedback('correction', 'Good rep! Try squatting a bit deeper', 'knee', this.minDepthReachedInRep, 6);
          } else {
            feedback = this.createFeedback('positive', 'Great depth and form!', 'knee', this.minDepthReachedInRep, 0);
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
      secondaryAngle: Math.round(hipAngle),
      isRepCompleted,
      isPoseConfident: smoothedLeft !== null || smoothedRight !== null,
      bodyVisibilityScore: 95,
      guidanceMessage: this.phase === 'ECCENTRIC' ? 'Lower hips down...' : this.phase === 'INFLECTION' ? 'Drive through heels...' : 'Stand tall',
    };
  }
}
