import { calculateThreePointAngle, AngleSmoother, calculateTrunkVerticalAngle } from '../src/engine/angles';
import { createStateMachine } from '../src/engine/stateMachines';
import { generateTestExerciseLandmarkSequence } from '../src/engine/PoseDetectionService';
import { evaluateCameraPositioning } from '../src/engine/positioning';
import { FormScoreCalculator } from '../src/engine/FormScoreCalculator';

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

console.log('--- Running FormX AI Computer Vision & State Machine Tests ---');

// 1. Angle calculations tests
console.log('Testing 3-Point Angle Calculations...');
const angle90 = calculateThreePointAngle({ x: 0, y: 1 }, { x: 0, y: 0 }, { x: 1, y: 0 });
assert(angle90 !== null && Math.abs(angle90 - 90.0) < 0.1, `Expected ~90°, got ${angle90}`);

const angle180 = calculateThreePointAngle({ x: 0, y: 1 }, { x: 0, y: 0 }, { x: 0, y: -1 });
assert(angle180 !== null && Math.abs(angle180 - 180.0) < 0.1, `Expected ~180°, got ${angle180}`);

const lowConfAngle = calculateThreePointAngle(
  { x: 0, y: 1, visibility: 0.1 },
  { x: 0, y: 0, visibility: 0.9 },
  { x: 1, y: 0, visibility: 0.9 }
);
assert(lowConfAngle === null, 'Expected null when landmark visibility is below threshold');

const missingAngle = calculateThreePointAngle(null, { x: 0, y: 0 }, { x: 1, y: 0 });
assert(missingAngle === null, 'Expected null when landmark is null');
console.log('Angle calculation tests passed.');

// 2. Trunk angle calculation test
console.log('Testing Trunk Vertical Angle calculation...');
const verticalTrunk = calculateTrunkVerticalAngle({ x: 0.5, y: 0.2 }, { x: 0.5, y: 0.6 });
assert(verticalTrunk !== null && verticalTrunk < 0.1, `Expected ~0° vertical, got ${verticalTrunk}`);

const tiltedTrunk = calculateTrunkVerticalAngle({ x: 0.3, y: 0.2 }, { x: 0.5, y: 0.4 });
assert(tiltedTrunk !== null && Math.abs(tiltedTrunk - 45.0) < 0.2, `Expected ~45° tilt, got ${tiltedTrunk}`);
console.log('Trunk angle tests passed.');

// 3. Angle Smoother test
console.log('Testing Angle Smoother (EMA)...');
const smoother = new AngleSmoother(0.5);
assert(smoother.update(100) === 100, 'Initial smoother value should equal first input');
const smoothed2 = smoother.update(120);
assert(smoothed2 === 110, `Expected smoothed value 110, got ${smoothed2}`);
console.log('Angle Smoother test passed.');

// 4. Squat State Machine tests
console.log('Testing Squat State Machine with simulated landmark sequence...');
const squatMachine = createStateMachine('squats');
const squatFrames = generateTestExerciseLandmarkSequence('squats', 3);

let repsDetected = 0;
for (const frame of squatFrames) {
  const res = squatMachine.update(frame);
  if (res.isRepCompleted) {
    repsDetected++;
  }
}
assert(repsDetected === 3, `Expected 3 completed squat reps, got ${repsDetected}`);
assert(squatMachine.getReps() === 3, `Expected state machine getReps()=3, got ${squatMachine.getReps()}`);
console.log(`Squat State Machine: successfully completed ${repsDetected} full movement cycles!`);

// 5. Duplicate rep prevention & holding position test
console.log('Testing Duplicate Rep Prevention (holding position without duplicate count)...');
const holdingFrame = squatFrames[squatFrames.length - 1]; // Standing position
for (let i = 0; i < 20; i++) {
  const res = squatMachine.update(holdingFrame);
  assert(!res.isRepCompleted, 'Must not trigger duplicate rep when holding still');
}
assert(squatMachine.getReps() === 3, 'Rep count must remain exactly 3');
console.log('Duplicate rep prevention verified.');

// 6. Incomplete movement cycle rejection test
console.log('Testing Incomplete Movement Cycle Rejection...');
squatMachine.reset();
const halfFrames = squatFrames.slice(0, 4);
for (const f of halfFrames) {
  squatMachine.update(f);
}
squatMachine.update(squatFrames[0]);
assert(squatMachine.getReps() === 0, 'Incomplete shallow rep must not be counted');
console.log('Incomplete cycle rejection verified.');

// 7. Bicep Curl State Machine tests
console.log('Testing Bicep Curl State Machine...');
const curlMachine = createStateMachine('bicep-curls');
const curlFrames = generateTestExerciseLandmarkSequence('bicep-curls', 2);
for (const frame of curlFrames) {
  curlMachine.update(frame);
}
assert(curlMachine.getReps() === 2, `Expected 2 completed curl reps, got ${curlMachine.getReps()}`);
console.log('Bicep Curl State Machine verified.');

// 8. Push-Up State Machine tests
console.log('Testing Push-Up State Machine...');
const pushUpMachine = createStateMachine('push-ups');
const pushUpFrames = generateTestExerciseLandmarkSequence('push-ups', 2);
for (const frame of pushUpFrames) {
  pushUpMachine.update(frame);
}
assert(pushUpMachine.getReps() === 2, `Expected 2 completed push-up reps, got ${pushUpMachine.getReps()}`);
console.log('Push-Up State Machine verified.');

// 9. Lunge State Machine tests
console.log('Testing Lunge State Machine...');
const lungeMachine = createStateMachine('lunges');
const lungeFrames = generateTestExerciseLandmarkSequence('lunges', 2);
for (const frame of lungeFrames) {
  lungeMachine.update(frame);
}
assert(lungeMachine.getReps() === 2, `Expected 2 completed lunge reps, got ${lungeMachine.getReps()}`);
console.log('Lunge State Machine verified.');

// 10. Shoulder Press State Machine tests
console.log('Testing Shoulder Press State Machine...');
const pressMachine = createStateMachine('shoulder-press');
const pressFrames = generateTestExerciseLandmarkSequence('shoulder-press', 2);
for (const frame of pressFrames) {
  pressMachine.update(frame);
}
assert(pressMachine.getReps() === 2, `Expected 2 completed press reps, got ${pressMachine.getReps()}`);
console.log('Shoulder Press State Machine verified.');

// 11. Plank Tracker tests
console.log('Testing Plank Isometric Tracker...');
const plankTracker = createStateMachine('plank');
// Frame with straight line shoulder-hip-ankle
const plankAlignedFrame = {
  left_shoulder: { x: 0.3, y: 0.4, visibility: 0.95 },
  left_hip: { x: 0.5, y: 0.4, visibility: 0.95 },
  left_ankle: { x: 0.7, y: 0.4, visibility: 0.95 },
};
// Update 5 times
for (let i = 0; i < 5; i++) {
  const pRes = plankTracker.update(plankAlignedFrame);
  assert(pRes.phase === 'INFLECTION' || pRes.phase === 'START', 'Plank should be in tracking hold');
}
console.log('Plank Isometric Tracker verified.');

// 12. Positioning Guidance tests
console.log('Testing Camera Positioning Assistant...');
const optimalPose = squatFrames[0];
const optimalGuidance = evaluateCameraPositioning(optimalPose, 'squats');
assert(optimalGuidance.isReady === true, `Expected ready status for optimal pose, got ${optimalGuidance.message}`);

const emptyGuidance = evaluateCameraPositioning(null, 'squats');
assert(emptyGuidance.isReady === false, 'Expected not ready for empty frame');
console.log('Camera Positioning Assistant verified.');

// 13. Form Score Calculator tests
console.log('Testing Explainable Form Score Calculator...');
const breakdown = FormScoreCalculator.calculate(
  'squats',
  10,
  35,
  [{ category: 'positive', message: 'Great depth!', timestamp: Date.now() }],
  92.0
);
assert(breakdown.finalScore >= 80 && breakdown.finalScore <= 100, `Expected high score, got ${breakdown.finalScore}`);
assert(breakdown.explanation.length > 10, 'Expected detailed explanation');
console.log(`Form Score Calculator breakdown: Final score ${breakdown.finalScore}/100, explanation: "${breakdown.explanation}"`);

console.log('--- ALL CV & STATE MACHINE TESTS PASSED CLEANLY! ---');
