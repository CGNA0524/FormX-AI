import { Landmark } from '../types';

export interface AnglePoint {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}

/**
 * Calculates the interior angle (in degrees, 0 to 180) at vertex point B
 * formed by rays BA and BC using the 2D Euclidean vector dot product.
 */
export function calculateThreePointAngle(
  pointA: AnglePoint | null | undefined,
  pointB: AnglePoint | null | undefined,
  pointC: AnglePoint | null | undefined,
  minVisibility: number = 0.3
): number | null {
  if (!pointA || !pointB || !pointC) return null;

  // Validate landmark confidence / visibility if present
  if (
    (pointA.visibility !== undefined && pointA.visibility < minVisibility) ||
    (pointB.visibility !== undefined && pointB.visibility < minVisibility) ||
    (pointC.visibility !== undefined && pointC.visibility < minVisibility)
  ) {
    return null;
  }

  // Vector BA: from B to A
  const vBAx = pointA.x - pointB.x;
  const vBAy = pointA.y - pointB.y;

  // Vector BC: from B to C
  const vBCx = pointC.x - pointB.x;
  const vBCy = pointC.y - pointB.y;

  // Magnitudes
  const magBA = Math.sqrt(vBAx * vBAx + vBAy * vBAy);
  const magBC = Math.sqrt(vBCx * vBCx + vBCy * vBCy);

  if (magBA < 0.0001 || magBC < 0.0001) {
    return null;
  }

  // Dot product
  const dot = vBAx * vBCx + vBAy * vBCy;

  // Cosine of angle clamped to [-1.0, 1.0] to prevent floating point domain errors
  const cosTheta = Math.max(-1.0, Math.min(1.0, dot / (magBA * magBC)));

  // Convert radians to degrees
  const angleRad = Math.acos(cosTheta);
  const angleDeg = (angleRad * 180.0) / Math.PI;

  return Math.round(angleDeg * 10) / 10;
}

/**
 * Exponential Moving Average (EMA) smoother for real-time joint angles.
 * Alpha closer to 1.0 = more responsive, closer to 0.0 = smoother/less jitter.
 */
export class AngleSmoother {
  private currentVal: number | null = null;
  private alpha: number;

  constructor(alpha: number = 0.4) {
    this.alpha = alpha;
  }

  public update(newVal: number | null): number | null {
    if (newVal === null) return this.currentVal;
    if (this.currentVal === null) {
      this.currentVal = newVal;
      return newVal;
    }
    this.currentVal = this.alpha * newVal + (1 - this.alpha) * this.currentVal;
    return Math.round(this.currentVal * 10) / 10;
  }

  public reset(): void {
    this.currentVal = null;
  }

  public get(): number | null {
    return this.currentVal;
  }
}

/**
 * Calculates trunk inclination relative to the vertical gravity vector.
 * 0° = completely vertical, 90° = horizontal torso.
 */
export function calculateTrunkVerticalAngle(
  shoulder: AnglePoint | null | undefined,
  hip: AnglePoint | null | undefined
): number | null {
  if (!shoulder || !hip) return null;
  const dx = Math.abs(shoulder.x - hip.x);
  const dy = Math.abs(shoulder.y - hip.y);
  if (dy < 0.0001) return 90.0;
  const angleRad = Math.atan2(dx, dy);
  return Math.round(((angleRad * 180.0) / Math.PI) * 10) / 10;
}
