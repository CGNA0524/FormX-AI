import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import Svg, {
  Circle,
  Line,
  Path,
  G,
  Defs,
  LinearGradient,
  Stop,
  Ellipse,
} from 'react-native-svg';
import { Play, Pause, Gauge, CheckCircle2, Film } from 'lucide-react-native';
import { Colors, BorderRadius } from '../constants/theme';
import { ExerciseSlug } from '../types';

const EXERCISE_VIDEOS: Partial<Record<ExerciseSlug, any>> = {
  'shoulder-press': require('../../assets/videos/shoulder-press.mp4'),
};

interface ExerciseDemoPlayerProps {
  slug: ExerciseSlug;
  exerciseName?: string;
  compact?: boolean;
  isVisible?: boolean;
}

interface JointCoords {
  head: { x: number; y: number };
  neck: { x: number; y: number };
  lShoulder: { x: number; y: number };
  rShoulder: { x: number; y: number };
  lElbow: { x: number; y: number };
  rElbow: { x: number; y: number };
  lWrist: { x: number; y: number };
  rWrist: { x: number; y: number };
  lHip: { x: number; y: number };
  rHip: { x: number; y: number };
  lKnee: { x: number; y: number };
  rKnee: { x: number; y: number };
  lAnkle: { x: number; y: number };
  rAnkle: { x: number; y: number };
  phaseLabel: string;
  angleLabel: string;
  formTip: string;
  highlightZone: 'legs' | 'chest_arms' | 'biceps' | 'shoulders' | 'core' | 'back';
  propType?: 'barbell' | 'machine' | 'treadmill' | 'none';
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getPoseForProgress(rawSlug: ExerciseSlug, rawPhase: number): JointCoords {
  const p = 0.5 - 0.5 * Math.cos(rawPhase * Math.PI * 2);
  const isGoingDown = rawPhase < 0.5;

  // Map new Dumbbell, Barbell, Machine, and Bodyweight exercises to their exact biomechanical motion
  let slug = rawSlug;
  if (rawSlug === 'dumbbell-goblet-squat' || rawSlug === 'dumbbell-calf-raise') slug = 'squats';
  else if (rawSlug === 'dumbbell-bench-press' || rawSlug === 'incline-dumbbell-press' || rawSlug === 'incline-barbell-press' || rawSlug === 'barbell-skull-crusher') slug = 'barbell-bench-press';
  else if (rawSlug === 'hammer-curl' || rawSlug === 'concentration-curl') slug = 'bicep-curls';
  else if (rawSlug === 'one-arm-dumbbell-row' || rawSlug === 'barbell-bent-over-row' || rawSlug === 'cable-face-pull') slug = 'cable-seated-row';
  else if (rawSlug === 'pull-ups') slug = 'lat-pulldown';
  else if (rawSlug === 'parallel-bar-dips' || rawSlug === 'dumbbell-tricep-extension' || rawSlug === 'tricep-pushdown-cable') slug = 'push-ups';
  else if (rawSlug === 'dumbbell-romanian-deadlift' || rawSlug === 'barbell-romanian-deadlift' || rawSlug === 'barbell-hip-thrust' || rawSlug === 'glute-bridges') slug = 'barbell-deadlift';
  else if (rawSlug === 'leg-extension-machine' || rawSlug === 'leg-curl-machine') slug = 'leg-press-machine';
  else if (rawSlug === 'machine-shoulder-press' || rawSlug === 'barbell-overhead-press' || rawSlug === 'arnold-press') slug = 'shoulder-press';
  else if (rawSlug === 'ab-crunch-machine') slug = 'chest-press-machine';

  if (
    rawSlug === 'dumbbell-lateral-raise' ||
    rawSlug === 'dumbbell-front-raise' ||
    rawSlug === 'machine-lateral-raise' ||
    rawSlug === 'dumbbell-chest-fly' ||
    rawSlug === 'pec-deck-fly'
  ) {
    const raiseAngle = Math.round(lerp(18, 88, p));
    const armOut = lerp(12, 54, p);
    const armY = lerp(136, 70, p);
    return {
      head: { x: 150, y: 38 },
      neck: { x: 150, y: 56 },
      lShoulder: { x: 120, y: 70 },
      rShoulder: { x: 180, y: 70 },
      lElbow: { x: 120 - armOut * 0.55, y: lerp(104, 70, p) },
      rElbow: { x: 180 + armOut * 0.55, y: lerp(104, 70, p) },
      lWrist: { x: 120 - armOut, y: armY },
      rWrist: { x: 180 + armOut, y: armY },
      lHip: { x: 132, y: 136 },
      rHip: { x: 168, y: 136 },
      lKnee: { x: 130, y: 176 },
      rKnee: { x: 170, y: 176 },
      lAnkle: { x: 128, y: 214 },
      rAnkle: { x: 172, y: 214 },
      phaseLabel: p < 0.15 ? 'ARMS AT SIDES' : p > 0.85 ? 'SHOULDER LEVEL (90°)' : isGoingDown ? 'RAISING' : 'LOWERING',
      angleLabel: `Shoulder: ${raiseAngle}°`,
      formTip: 'Raise smoothly to shoulder height without shrugging traps',
      highlightZone: rawSlug.includes('fly') ? 'chest_arms' : 'shoulders',
      propType: rawSlug.includes('machine') || rawSlug.includes('pec') ? 'machine' : 'none',
    };
  }

  if (slug === 'squats' || slug === 'barbell-squat') {
    const hipY = lerp(115, 162, p);
    const hipX = lerp(145, 128, p);
    const shoulderY = lerp(62, 108, p);
    const shoulderX = lerp(148, 146, p);
    const kneeX = lerp(148, 174, p);
    const kneeY = lerp(164, 162, p);
    const kneeAngle = Math.round(lerp(174, 88, p));
    const isBarbell = slug === 'barbell-squat';

    return {
      head: { x: shoulderX + 4, y: shoulderY - 22 },
      neck: { x: shoulderX, y: shoulderY - 6 },
      lShoulder: { x: shoulderX, y: shoulderY },
      rShoulder: { x: shoulderX + 6, y: shoulderY + 2 },
      lElbow: { x: shoulderX + (isBarbell ? -10 : lerp(12, 34, p)), y: shoulderY + (isBarbell ? 18 : lerp(26, 4, p)) },
      rElbow: { x: shoulderX + (isBarbell ? -6 : lerp(16, 38, p)), y: shoulderY + (isBarbell ? 18 : lerp(26, 6, p)) },
      lWrist: { x: shoulderX + (isBarbell ? -4 : lerp(20, 56, p)), y: shoulderY + (isBarbell ? -2 : lerp(48, 0, p)) },
      rWrist: { x: shoulderX + (isBarbell ? 2 : lerp(24, 60, p)), y: shoulderY + (isBarbell ? -2 : lerp(48, 2, p)) },
      lHip: { x: hipX, y: hipY },
      rHip: { x: hipX + 6, y: hipY + 2 },
      lKnee: { x: kneeX, y: kneeY },
      rKnee: { x: kneeX + 6, y: kneeY + 2 },
      lAnkle: { x: 146, y: 212 },
      rAnkle: { x: 154, y: 212 },
      phaseLabel: p < 0.15 ? 'START' : p > 0.85 ? 'PARALLEL DEPTH' : isGoingDown ? 'ECCENTRIC' : 'CONCENTRIC',
      angleLabel: `Knee: ${kneeAngle}°`,
      formTip: isBarbell
        ? 'Keep barbell rod balanced over midfoot — brace core & drive up'
        : p > 0.8
        ? 'Thighs parallel to floor — chest lifted, heels planted'
        : isGoingDown
        ? 'Hinge hips back & bend knees smoothly'
        : 'Drive through heels to full standing lockout',
      highlightZone: 'legs',
      propType: isBarbell ? 'barbell' : 'none',
    };
  }

  if (slug === 'chest-press-machine' || slug === 'barbell-bench-press') {
    const isBarbell = slug === 'barbell-bench-press';
    const pressX = lerp(0, 34, p);
    const elbowAngle = Math.round(lerp(88, 166, p));

    if (isBarbell) {
      // Horizontal supine bench press view
      const barDrop = lerp(0, 26, p);
      return {
        head: { x: 76, y: 154 },
        neck: { x: 94, y: 156 },
        lShoulder: { x: 108, y: 156 },
        rShoulder: { x: 108, y: 156 },
        lElbow: { x: 108, y: lerp(128, 162, p) },
        rElbow: { x: 114, y: lerp(128, 162, p) },
        lWrist: { x: 110, y: 100 + barDrop },
        rWrist: { x: 116, y: 100 + barDrop },
        lHip: { x: 170, y: 158 },
        rHip: { x: 170, y: 158 },
        lKnee: { x: 212, y: 158 },
        rKnee: { x: 212, y: 158 },
        lAnkle: { x: 214, y: 208 },
        rAnkle: { x: 214, y: 208 },
        phaseLabel: p < 0.15 ? 'LOCKOUT' : p > 0.85 ? 'CHEST TOUCH' : isGoingDown ? 'LOWERING ROD' : 'PRESSING UP',
        angleLabel: `Elbow: ${elbowAngle}°`,
        formTip: 'Lower barbell rod to mid-chest with elbows tucked at ~45°',
        highlightZone: 'chest_arms',
        propType: 'barbell',
      };
    }

    // Seated chest press machine
    return {
      head: { x: 114, y: 66 },
      neck: { x: 114, y: 84 },
      lShoulder: { x: 114, y: 98 },
      rShoulder: { x: 120, y: 100 },
      lElbow: { x: 114 + pressX * 0.55, y: 124 },
      rElbow: { x: 120 + pressX * 0.55, y: 126 },
      lWrist: { x: 136 + pressX, y: 102 },
      rWrist: { x: 142 + pressX, y: 104 },
      lHip: { x: 116, y: 154 },
      rHip: { x: 122, y: 154 },
      lKnee: { x: 162, y: 156 },
      rKnee: { x: 168, y: 156 },
      lAnkle: { x: 164, y: 210 },
      rAnkle: { x: 170, y: 210 },
      phaseLabel: p < 0.15 ? 'START RACK' : p > 0.85 ? 'PEAK PRESS' : isGoingDown ? 'PRESSING' : 'CONTROLLED RETURN',
      angleLabel: `Elbow: ${elbowAngle}°`,
      formTip: 'Keep shoulder blades pressed into backrest as you push handles forward',
      highlightZone: 'chest_arms',
      propType: 'machine',
    };
  }

  if (slug === 'lat-pulldown' || slug === 'cable-seated-row') {
    const isRow = slug === 'cable-seated-row';
    const elbowAngle = Math.round(lerp(164, 62, p));

    if (isRow) {
      const pull = lerp(0, 38, p);
      return {
        head: { x: 108, y: 66 },
        neck: { x: 108, y: 84 },
        lShoulder: { x: 108, y: 98 },
        rShoulder: { x: 114, y: 100 },
        lElbow: { x: 134 - pull, y: 122 },
        rElbow: { x: 140 - pull, y: 124 },
        lWrist: { x: 168 - pull * 0.9, y: 118 },
        rWrist: { x: 174 - pull * 0.9, y: 120 },
        lHip: { x: 110, y: 154 },
        rHip: { x: 116, y: 154 },
        lKnee: { x: 160, y: 158 },
        rKnee: { x: 166, y: 158 },
        lAnkle: { x: 204, y: 172 },
        rAnkle: { x: 208, y: 172 },
        phaseLabel: p < 0.15 ? 'EXTENDED' : p > 0.85 ? 'SCAPULAR SQUEEZE' : isGoingDown ? 'ROWING' : 'RELEASING',
        angleLabel: `Elbow: ${elbowAngle}°`,
        formTip: 'Pull cable handle to lower ribs & squeeze shoulder blades together',
        highlightZone: 'back',
        propType: 'machine',
      };
    }

    // Lat pulldown machine
    const barY = lerp(24, 72, p);
    return {
      head: { x: 150, y: 54 },
      neck: { x: 150, y: 72 },
      lShoulder: { x: 122, y: 84 },
      rShoulder: { x: 178, y: 84 },
      lElbow: { x: lerp(108, 100, p), y: lerp(54, 114, p) },
      rElbow: { x: lerp(192, 200, p), y: lerp(54, 114, p) },
      lWrist: { x: 106, y: barY },
      rWrist: { x: 194, y: barY },
      lHip: { x: 132, y: 146 },
      rHip: { x: 168, y: 146 },
      lKnee: { x: 128, y: 182 },
      rKnee: { x: 172, y: 182 },
      lAnkle: { x: 128, y: 214 },
      rAnkle: { x: 172, y: 214 },
      phaseLabel: p < 0.15 ? 'OVERHEAD STRETCH' : p > 0.85 ? 'CHEST PULL' : isGoingDown ? 'PULLING DOWN' : 'CONTROLLING UP',
      angleLabel: `Elbow: ${elbowAngle}°`,
      formTip: 'Drive elbows straight down toward hips — keep chest lifted',
      highlightZone: 'back',
      propType: 'machine',
    };
  }

  if (slug === 'leg-press-machine') {
    const push = lerp(0, 34, p);
    const kneeAngle = Math.round(lerp(90, 162, p));
    return {
      head: { x: 86, y: 118 },
      neck: { x: 96, y: 132 },
      lShoulder: { x: 104, y: 144 },
      rShoulder: { x: 108, y: 144 },
      lElbow: { x: 118, y: 168 },
      rElbow: { x: 122, y: 168 },
      lWrist: { x: 132, y: 178 },
      rWrist: { x: 136, y: 178 },
      lHip: { x: 122, y: 184 },
      rHip: { x: 126, y: 184 },
      lKnee: { x: 154 + push * 0.5, y: 140 - push * 0.3 },
      rKnee: { x: 158 + push * 0.5, y: 140 - push * 0.3 },
      lAnkle: { x: 188 + push, y: 108 - push * 0.5 },
      rAnkle: { x: 194 + push, y: 108 - push * 0.5 },
      phaseLabel: p < 0.15 ? '90° DEPTH' : p > 0.85 ? 'EXTENDED' : isGoingDown ? 'PRESSING SLED' : 'LOWERING SLED',
      angleLabel: `Knee: ${kneeAngle}°`,
      formTip: 'Press through heels without locking knees at top of sled',
      highlightZone: 'legs',
      propType: 'machine',
    };
  }

  if (slug === 'barbell-deadlift') {
    const hingeY = lerp(0, 38, p);
    const hingeX = lerp(0, 20, p);
    const hipAngle = Math.round(lerp(172, 98, p));
    return {
      head: { x: 146 + hingeX * 1.1, y: 40 + hingeY },
      neck: { x: 146 + hingeX * 0.9, y: 56 + hingeY },
      lShoulder: { x: 146 + hingeX * 0.8, y: 68 + hingeY },
      rShoulder: { x: 152 + hingeX * 0.8, y: 68 + hingeY },
      lElbow: { x: 148 + hingeX * 0.7, y: 102 + hingeY * 0.9 },
      rElbow: { x: 154 + hingeX * 0.7, y: 102 + hingeY * 0.9 },
      lWrist: { x: 150 + hingeX * 0.6, y: 136 + hingeY * 0.9 },
      rWrist: { x: 156 + hingeX * 0.6, y: 136 + hingeY * 0.9 },
      lHip: { x: 142 - hingeX * 0.5, y: 124 + hingeY * 0.35 },
      rHip: { x: 148 - hingeX * 0.5, y: 124 + hingeY * 0.35 },
      lKnee: { x: 146 + hingeX * 0.3, y: 168 + hingeY * 0.15 },
      rKnee: { x: 152 + hingeX * 0.3, y: 168 + hingeY * 0.15 },
      lAnkle: { x: 146, y: 212 },
      rAnkle: { x: 154, y: 212 },
      phaseLabel: p < 0.15 ? 'LOCKOUT' : p > 0.85 ? 'HINGE SETUP' : isGoingDown ? 'HIP HINGE' : 'PULLING UP',
      angleLabel: `Hip: ${hipAngle}°`,
      formTip: 'Keep barbell rod close to shins & maintain a flat neutral spine',
      highlightZone: 'legs',
      propType: 'barbell',
    };
  }

  if (slug === 'treadmill-run') {
    const stride = Math.sin(rawPhase * Math.PI * 2);
    const armSwing = stride * 18;
    const bounce = Math.abs(stride) * 4;
    return {
      head: { x: 154, y: 40 - bounce },
      neck: { x: 150, y: 56 - bounce },
      lShoulder: { x: 148, y: 68 - bounce },
      rShoulder: { x: 154, y: 68 - bounce },
      lElbow: { x: 144 - armSwing * 0.6, y: 98 - bounce },
      rElbow: { x: 156 + armSwing * 0.6, y: 98 - bounce },
      lWrist: { x: 164 - armSwing, y: 94 - bounce },
      rWrist: { x: 170 + armSwing, y: 94 - bounce },
      lHip: { x: 144, y: 122 - bounce },
      rHip: { x: 150, y: 122 - bounce },
      lKnee: { x: 146 + stride * 24, y: 164 - Math.max(0, stride) * 14 },
      rKnee: { x: 150 - stride * 24, y: 164 - Math.max(0, -stride) * 14 },
      lAnkle: { x: 142 + stride * 34, y: 204 - Math.max(0, stride) * 18 },
      rAnkle: { x: 146 - stride * 34, y: 204 - Math.max(0, -stride) * 18 },
      phaseLabel: 'ACTIVE CADENCE',
      angleLabel: 'Upright Posture',
      formTip: 'Land softly beneath hips with tall chest & 90° arm swing',
      highlightZone: 'legs',
      propType: 'treadmill',
    };
  }

  if (slug === 'push-ups') {
    const bodyDrop = lerp(0, 32, p);
    const elbowAngle = Math.round(lerp(172, 86, p));

    return {
      head: { x: 218, y: 120 + bodyDrop },
      neck: { x: 202, y: 128 + bodyDrop },
      lShoulder: { x: 192, y: 134 + bodyDrop },
      rShoulder: { x: 192, y: 134 + bodyDrop },
      lElbow: { x: lerp(192, 174, p), y: lerp(164, 152 + bodyDrop * 0.4, p) },
      rElbow: { x: lerp(192, 174, p), y: lerp(164, 152 + bodyDrop * 0.4, p) },
      lWrist: { x: 196, y: 196 },
      rWrist: { x: 196, y: 196 },
      lHip: { x: 128, y: 156 + bodyDrop * 0.55 },
      rHip: { x: 128, y: 156 + bodyDrop * 0.55 },
      lKnee: { x: 86, y: 174 + bodyDrop * 0.25 },
      rKnee: { x: 86, y: 174 + bodyDrop * 0.25 },
      lAnkle: { x: 46, y: 194 },
      rAnkle: { x: 46, y: 194 },
      phaseLabel: p < 0.15 ? 'HIGH PLANK' : p > 0.85 ? 'BOTTOM (90°)' : isGoingDown ? 'LOWERING' : 'PUSHING UP',
      angleLabel: `Elbow: ${elbowAngle}°`,
      formTip:
        p > 0.8
          ? 'Chest 2 inches above floor — elbows tucked at 45°'
          : 'Keep head, hips, and ankles in one straight rigid line',
      highlightZone: 'chest_arms',
    };
  }

  if (slug === 'bicep-curls' || slug === 'barbell-curl') {
    const wristY = lerp(150, 74, p);
    const wristOffset = slug === 'barbell-curl' ? 0 : lerp(0, -10, p);
    const elbowAngle = Math.round(lerp(170, 44, p));

    return {
      head: { x: 150, y: 38 },
      neck: { x: 150, y: 56 },
      lShoulder: { x: 120, y: 68 },
      rShoulder: { x: 180, y: 68 },
      lElbow: { x: 112, y: 108 },
      rElbow: { x: 188, y: 108 },
      lWrist: { x: 110 + wristOffset, y: wristY },
      rWrist: { x: 190 - wristOffset, y: wristY },
      lHip: { x: 132, y: 134 },
      rHip: { x: 168, y: 134 },
      lKnee: { x: 130, y: 174 },
      rKnee: { x: 170, y: 174 },
      lAnkle: { x: 128, y: 214 },
      rAnkle: { x: 172, y: 214 },
      phaseLabel: p < 0.15 ? 'FULL EXTENSION' : p > 0.85 ? 'PEAK SQUEEZE' : isGoingDown ? 'CURLING UP' : 'LOWERING',
      angleLabel: `Elbow: ${elbowAngle}°`,
      formTip:
        slug === 'barbell-curl'
          ? 'Curl straight barbell rod up smoothly — keep elbows pinned to sides'
          : p > 0.8
          ? 'Squeeze biceps at shoulder height without swinging torso'
          : 'Keep elbows pinned tightly to your ribs',
      highlightZone: 'biceps',
      propType: slug === 'barbell-curl' ? 'barbell' : 'none',
    };
  }

  if (slug === 'lunges') {
    const drop = lerp(0, 36, p);
    const frontKneeAngle = Math.round(lerp(172, 90, p));

    return {
      head: { x: 146, y: 40 + drop },
      neck: { x: 146, y: 56 + drop },
      lShoulder: { x: 146, y: 66 + drop },
      rShoulder: { x: 152, y: 66 + drop },
      lElbow: { x: 138, y: 98 + drop },
      rElbow: { x: 158, y: 98 + drop },
      lWrist: { x: 146, y: 118 + drop },
      rWrist: { x: 156, y: 118 + drop },
      lHip: { x: 144, y: 122 + drop },
      rHip: { x: 150, y: 122 + drop },
      lKnee: { x: lerp(150, 188, p), y: lerp(168, 166, p) },
      rKnee: { x: lerp(142, 108, p), y: lerp(168, 200, p) },
      lAnkle: { x: lerp(150, 190, p), y: 212 },
      rAnkle: { x: lerp(142, 84, p), y: 212 },
      phaseLabel: p < 0.15 ? 'STANDING' : p > 0.85 ? 'DEEP LUNGE (90°)' : isGoingDown ? 'STEP & DROP' : 'DRIVE BACK',
      angleLabel: `Front Knee: ${frontKneeAngle}°`,
      formTip:
        p > 0.8
          ? 'Front knee aligned over ankle — back knee hovers off floor'
          : 'Keep torso upright and core braced throughout lunge',
      highlightZone: 'legs',
    };
  }

  if (slug === 'shoulder-press') {
    const wristY = lerp(66, 20, p);
    const elbowY = lerp(100, 44, p);
    const elbowXOffset = lerp(0, 10, p);
    const elbowAngle = Math.round(lerp(86, 168, p));

    return {
      head: { x: 150, y: 38 },
      neck: { x: 150, y: 56 },
      lShoulder: { x: 120, y: 70 },
      rShoulder: { x: 180, y: 70 },
      lElbow: { x: 102 + elbowXOffset, y: elbowY },
      rElbow: { x: 198 - elbowXOffset, y: elbowY },
      lWrist: { x: 112 + elbowXOffset * 0.6, y: wristY },
      rWrist: { x: 188 - elbowXOffset * 0.6, y: wristY },
      lHip: { x: 132, y: 136 },
      rHip: { x: 168, y: 136 },
      lKnee: { x: 130, y: 176 },
      rKnee: { x: 170, y: 176 },
      lAnkle: { x: 128, y: 214 },
      rAnkle: { x: 172, y: 214 },
      phaseLabel: p < 0.15 ? 'RACKED BASE' : p > 0.85 ? 'OVERHEAD LOCKOUT' : isGoingDown ? 'PRESSING UP' : 'CONTROLLED LOWER',
      angleLabel: `Elbow: ${elbowAngle}°`,
      formTip:
        p > 0.8
          ? 'Full overhead extension without shrugging shoulders'
          : 'Brace core and keep ribs down as you press vertically',
      highlightZone: 'shoulders',
    };
  }

  const breathe = Math.sin(rawPhase * Math.PI * 2) * 1.5;
  return {
    head: { x: 224, y: 146 + breathe },
    neck: { x: 206, y: 150 + breathe },
    lShoulder: { x: 194, y: 152 + breathe },
    rShoulder: { x: 194, y: 152 + breathe },
    lElbow: { x: 194, y: 190 },
    rElbow: { x: 194, y: 190 },
    lWrist: { x: 220, y: 192 },
    rWrist: { x: 220, y: 192 },
    lHip: { x: 124, y: 158 + breathe },
    rHip: { x: 124, y: 158 + breathe },
    lKnee: { x: 82, y: 174 },
    rKnee: { x: 82, y: 174 },
    lAnkle: { x: 42, y: 190 },
    rAnkle: { x: 42, y: 190 },
    phaseLabel: 'ISOMETRIC HOLD',
    angleLabel: 'Body Line: 176°',
    formTip: 'Squeeze glutes & pull navel toward spine — avoid hip sag',
    highlightZone: 'core',
  };
}

export const ExerciseDemoPlayer: React.FC<ExerciseDemoPlayerProps> = ({
  slug,
  compact = false,
  isVisible = true,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [slowMo, setSlowMo] = useState(false);
  const [progress, setProgress] = useState(0);
  const htmlVideoRef = useRef<HTMLVideoElement | null>(null);

  const videoAsset = EXERCISE_VIDEOS[slug];
  const hasRealVideo = Platform.OS === 'web' && !!videoAsset;

  // Sync HTML5 video play/pause & speed when real MP4 is used
  useEffect(() => {
    if (!hasRealVideo || !htmlVideoRef.current) return;
    const v = htmlVideoRef.current;
    v.playbackRate = slowMo ? 0.5 : 1.0;
    if (isPlaying && isVisible) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [hasRealVideo, isPlaying, slowMo, isVisible]);

  // Animation loop for 3D-shaded anatomical SVG model (throttled to ~24fps, paused when offscreen)
  useEffect(() => {
    if (hasRealVideo || !isPlaying || !isVisible) return;
    let animId: number;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      if (dt >= 0.066) {
        lastTime = now;
        const cycleSpeed = slowMo ? 0.22 : 0.42;
        setProgress((prev) => (prev + dt * cycleSpeed) % 1);
      }
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [hasRealVideo, isPlaying, slowMo, slug, isVisible]);

  const pose = getPoseForProgress(slug, progress);

  const isLegActive = pose.highlightZone === 'legs';
  const isChestArmsActive = pose.highlightZone === 'chest_arms';
  const isBicepActive = pose.highlightZone === 'biceps';
  const isShoulderActive = pose.highlightZone === 'shoulders';
  const isCoreActive = pose.highlightZone === 'core' || pose.highlightZone === 'back';

  const videoUri =
    typeof videoAsset === 'string'
      ? videoAsset
      : videoAsset?.uri || videoAsset?.default || '';

  return (
    <View style={[styles.container, compact && styles.compactContainer]}>
      <View style={[styles.videoStage, compact && styles.compactStage]}>
        {/* Top Overlay Badges */}
        <View style={styles.stageTopBar}>
          <View style={styles.phasePill}>
            <View style={styles.liveDot} />
            <Text style={styles.phasePillText}>
              {hasRealVideo ? '3D ANATOMICAL DEMO' : pose.phaseLabel}
            </Text>
          </View>
          {hasRealVideo ? (
            <View style={styles.anglePill}>
              <Film size={12} color="#C9E8F4" style={{ marginRight: 4 }} />
              <Text style={styles.anglePillText}>REFERENCE VIDEO</Text>
            </View>
          ) : (
            <View style={styles.anglePill}>
              <Text style={styles.anglePillText}>{pose.angleLabel}</Text>
            </View>
          )}
        </View>

        {hasRealVideo ? (
          <video
            ref={htmlVideoRef}
            src={videoUri}
            autoPlay
            loop
            muted
            playsInline
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              backgroundColor: '#1E1E1E',
            }}
          />
        ) : (
          /* 3D-Shaded Anatomical Muscle Figure matching the reference video style */
          <Svg width="100%" height="100%" viewBox="0 0 300 230">
            <Defs>
              <LinearGradient id="muscleGrey" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor="#D1D5DB" />
                <Stop offset="50%" stopColor="#9CA3AF" />
                <Stop offset="100%" stopColor="#4B5563" />
              </LinearGradient>
              <LinearGradient id="muscleGreen" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor="#A3FF66" />
                <Stop offset="60%" stopColor="#65D630" />
                <Stop offset="100%" stopColor="#3B8C18" />
              </LinearGradient>
            </Defs>

            {/* Studio Floor Shadow */}
            <Ellipse cx="150" cy="216" rx="75" ry="6" fill="#0D0D0D" opacity={0.7} />

            {/* Equipment Props (Barbell Rod, Machine Frame, or Treadmill Deck) */}
            {pose.propType === 'treadmill' && (
              <G>
                <Line x1="70" y1="210" x2="225" y2="210" stroke="#64748B" strokeWidth="8" strokeLinecap="round" />
                <Line x1="205" y1="210" x2="215" y2="118" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
                <Line x1="185" y1="118" x2="222" y2="114" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
              </G>
            )}
            {pose.propType === 'machine' && (
              <G>
                <Line x1="76" y1="212" x2="76" y2="30" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
                <Line x1="76" y1="30" x2="180" y2="30" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
                <Line x1="76" y1="164" x2="195" y2="164" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
              </G>
            )}
            {pose.propType === 'barbell' && (
              <G>
                <Line
                  x1={pose.lWrist.x - 28}
                  y1={pose.lWrist.y}
                  x2={pose.rWrist.x + 28}
                  y2={pose.rWrist.y}
                  stroke="#E2E8F0"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <Circle cx={pose.lWrist.x - 28} cy={pose.lWrist.y} r="7" fill="#475569" stroke="#94A3B8" strokeWidth="1.5" />
                <Circle cx={pose.rWrist.x + 28} cy={pose.rWrist.y} r="7" fill="#475569" stroke="#94A3B8" strokeWidth="1.5" />
              </G>
            )}

            {/* Sculpted Anatomical Torso */}
            <Path
              d={`M ${pose.lShoulder.x} ${pose.lShoulder.y} L ${pose.rShoulder.x} ${pose.rShoulder.y} L ${pose.rHip.x} ${pose.rHip.y} L ${pose.lHip.x} ${pose.lHip.y} Z`}
              fill="url(#muscleGrey)"
              stroke="#374151"
              strokeWidth="1.5"
            />

            {/* Pectorals / Chest Sculpt */}
            <Ellipse
              cx={(pose.lShoulder.x + pose.rShoulder.x) / 2}
              cy={(pose.lShoulder.y + pose.rShoulder.y) / 2 + 12}
              rx={Math.max(8, Math.abs(pose.rShoulder.x - pose.lShoulder.x) * 0.38)}
              ry="9"
              fill={isChestArmsActive ? 'url(#muscleGreen)' : '#6B7280'}
              opacity={0.9}
            />

            {/* Abdominal Core Highlight */}
            <Line
              x1={(pose.lShoulder.x + pose.rShoulder.x) / 2}
              y1={(pose.lShoulder.y + pose.rShoulder.y) / 2 + 22}
              x2={(pose.lHip.x + pose.rHip.x) / 2}
              y2={(pose.lHip.y + pose.rHip.y) / 2 - 4}
              stroke={isCoreActive ? 'url(#muscleGreen)' : '#4B5563'}
              strokeWidth="11"
              strokeLinecap="round"
            />

            {/* Legs (Quads & Calves) */}
            <G>
              <Line
                x1={pose.lHip.x}
                y1={pose.lHip.y}
                x2={pose.lKnee.x}
                y2={pose.lKnee.y}
                stroke={isLegActive ? 'url(#muscleGreen)' : 'url(#muscleGrey)'}
                strokeWidth="13"
                strokeLinecap="round"
              />
              <Line
                x1={pose.rHip.x}
                y1={pose.rHip.y}
                x2={pose.rKnee.x}
                y2={pose.rKnee.y}
                stroke={isLegActive ? 'url(#muscleGreen)' : 'url(#muscleGrey)'}
                strokeWidth="13"
                strokeLinecap="round"
                opacity={0.92}
              />
              <Line
                x1={pose.lKnee.x}
                y1={pose.lKnee.y}
                x2={pose.lAnkle.x}
                y2={pose.lAnkle.y}
                stroke="url(#muscleGrey)"
                strokeWidth="9"
                strokeLinecap="round"
              />
              <Line
                x1={pose.rKnee.x}
                y1={pose.rKnee.y}
                x2={pose.rAnkle.x}
                y2={pose.rAnkle.y}
                stroke="url(#muscleGrey)"
                strokeWidth="9"
                strokeLinecap="round"
                opacity={0.92}
              />
            </G>

            {/* Arms (Deltoids, Biceps/Triceps, Forearms) */}
            <G>
              <Line
                x1={pose.lShoulder.x}
                y1={pose.lShoulder.y}
                x2={pose.lElbow.x}
                y2={pose.lElbow.y}
                stroke={isBicepActive || isShoulderActive || isChestArmsActive ? 'url(#muscleGreen)' : 'url(#muscleGrey)'}
                strokeWidth="11"
                strokeLinecap="round"
              />
              <Line
                x1={pose.rShoulder.x}
                y1={pose.rShoulder.y}
                x2={pose.rElbow.x}
                y2={pose.rElbow.y}
                stroke={isBicepActive || isShoulderActive || isChestArmsActive ? 'url(#muscleGreen)' : 'url(#muscleGrey)'}
                strokeWidth="11"
                strokeLinecap="round"
              />
              <Line
                x1={pose.lElbow.x}
                y1={pose.lElbow.y}
                x2={pose.lWrist.x}
                y2={pose.lWrist.y}
                stroke="url(#muscleGrey)"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <Line
                x1={pose.rElbow.x}
                y1={pose.rElbow.y}
                x2={pose.rWrist.x}
                y2={pose.rWrist.y}
                stroke="url(#muscleGrey)"
                strokeWidth="8"
                strokeLinecap="round"
              />
            </G>

            {/* Deltoid Caps */}
            <Circle
              cx={pose.lShoulder.x}
              cy={pose.lShoulder.y}
              r="7.5"
              fill={isShoulderActive || isChestArmsActive ? 'url(#muscleGreen)' : 'url(#muscleGrey)'}
            />
            <Circle
              cx={pose.rShoulder.x}
              cy={pose.rShoulder.y}
              r="7.5"
              fill={isShoulderActive || isChestArmsActive ? 'url(#muscleGreen)' : 'url(#muscleGrey)'}
            />

            {/* Anatomical Head & Neck */}
            <Line
              x1={pose.neck.x}
              y1={pose.neck.y}
              x2={pose.head.x}
              y2={pose.head.y}
              stroke="#9CA3AF"
              strokeWidth="6"
            />
            <Ellipse
              cx={pose.head.x}
              cy={pose.head.y}
              rx="10"
              ry="12"
              fill="url(#muscleGrey)"
              stroke="#4B5563"
              strokeWidth="1"
            />
          </Svg>
        )}

        {/* Bottom Playback Controls */}
        <View style={styles.stageControls}>
          <TouchableOpacity
            style={styles.controlBtn}
            onPress={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? (
              <Pause size={15} color="#FFFFFF" />
            ) : (
              <Play size={15} color="#FFFFFF" fill="#FFFFFF" />
            )}
            <Text style={styles.controlBtnText}>
              {isPlaying ? 'Pause' : 'Play'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlBtn, slowMo && styles.controlBtnActive]}
            onPress={() => setSlowMo(!slowMo)}
          >
            <Gauge size={15} color={slowMo ? '#111827' : '#FFFFFF'} />
            <Text style={[styles.controlBtnText, slowMo && { color: '#111827' }]}>
              {slowMo ? '0.5x Slow' : '1.0x Speed'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Form Checkpoint Banner */}
      <View style={styles.tipBanner}>
        <CheckCircle2 size={16} color="#185A24" />
        <Text style={styles.tipText}>
          {hasRealVideo
            ? 'Press vertically to full overhead extension without shrugging shoulders'
            : pose.formTip}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    backgroundColor: '#1E1E1E',
    borderWidth: 1,
    borderColor: '#2E3238',
  },
  compactContainer: {
    borderRadius: BorderRadius.lg,
  },
  videoStage: {
    height: 240,
    width: '100%',
    backgroundColor: '#1E1E1E',
    position: 'relative',
  },
  compactStage: {
    height: 205,
  },
  stageTopBar: {
    position: 'absolute',
    top: 10,
    left: 12,
    right: 12,
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  phasePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.full,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(124, 255, 80, 0.45)',
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#7CFF50',
  },
  phasePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },
  anglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.full,
  },
  anglePillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#C9E8F4',
  },
  stageControls: {
    position: 'absolute',
    bottom: 10,
    right: 12,
    zIndex: 10,
    flexDirection: 'row',
    gap: 8,
  },
  controlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(30, 41, 59, 0.88)',
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  controlBtnActive: {
    backgroundColor: '#CBECC8',
    borderColor: '#CBECC8',
  },
  controlBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  tipBanner: {
    backgroundColor: Colors.mintGreen,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: '#185A24',
    lineHeight: 18,
  },
});
