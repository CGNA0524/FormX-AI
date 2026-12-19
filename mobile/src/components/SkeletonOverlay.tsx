import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Line, Circle } from 'react-native-svg';
import { NormalizedLandmarks } from '../types';
import { SKELETON_CONNECTIONS, mapLandmarkToScreen } from '../engine/PoseDetectionService';
import { Colors } from '../constants/theme';

interface SkeletonOverlayProps {
  landmarks: NormalizedLandmarks | null;
  width: number;
  height: number;
  isMirrored?: boolean;
}

export const SkeletonOverlay: React.FC<SkeletonOverlayProps> = React.memo(({
  landmarks,
  width,
  height,
  isMirrored = false,
}) => {
  if (!landmarks || Object.keys(landmarks).length === 0 || width === 0 || height === 0) {
    return null;
  }

  return (
    <View style={[StyleSheet.absoluteFill, { width, height }]} pointerEvents="none">
      <Svg width={width} height={height}>
        {/* Draw Bones (Lines) */}
        {SKELETON_CONNECTIONS.map((conn, idx) => {
          const ptA = landmarks[conn.from];
          const ptB = landmarks[conn.to];
          if (!ptA || !ptB) return null;
          if (
            (ptA.visibility !== undefined && ptA.visibility < 0.45) ||
            (ptB.visibility !== undefined && ptB.visibility < 0.45)
          ) {
            return null;
          }

          const screenA = mapLandmarkToScreen(ptA, width, height, isMirrored);
          const screenB = mapLandmarkToScreen(ptB, width, height, isMirrored);

          return (
            <Line
              key={`bone-${idx}`}
              x1={screenA.x}
              y1={screenA.y}
              x2={screenB.x}
              y2={screenB.y}
              stroke="rgba(191, 221, 235, 0.85)" // Soft primary blue translucent
              strokeWidth="4"
              strokeLinecap="round"
            />
          );
        })}

        {/* Draw Joints (Circles) */}
        {Object.keys(landmarks).map((jointKey) => {
          const pt = landmarks[jointKey];
          if (!pt || (pt.visibility !== undefined && pt.visibility < 0.45)) {
            return null;
          }

          const screenPt = mapLandmarkToScreen(pt, width, height, isMirrored);
          const isHighConfidence = (pt.visibility ?? 1.0) >= 0.7;

          return (
            <Circle
              key={`joint-${jointKey}`}
              cx={screenPt.x}
              cy={screenPt.y}
              r={isHighConfidence ? 6 : 4.5}
              fill={isHighConfidence ? Colors.mintGreen : Colors.softPeach}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          );
        })}
      </Svg>
    </View>
  );
});
