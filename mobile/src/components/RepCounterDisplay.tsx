import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, BorderRadius, Spacing, Shadows } from '../constants/theme';
import { MovementPhase } from '../types';

interface RepCounterDisplayProps {
  reps: number;
  targetReps: number;
  currentSet: number;
  totalSets: number;
  phase: MovementPhase;
  formScore: number;
  primaryAngle: number;
}

export const RepCounterDisplay: React.FC<RepCounterDisplayProps> = ({
  reps,
  targetReps,
  currentSet,
  totalSets,
  phase,
  formScore,
  primaryAngle,
}) => {
  const getPhaseBadgeColor = () => {
    switch (phase) {
      case 'ECCENTRIC':
        return Colors.softPeach;
      case 'INFLECTION':
        return Colors.mintGreen;
      case 'CONCENTRIC':
        return Colors.skyBlue;
      default:
        return '#EDF2F7';
    }
  };

  return (
    <View style={[styles.container, Shadows.card]}>
      {/* Top row: Set tracker and form score */}
      <View style={styles.topRow}>
        <View style={styles.setBadge}>
          <Text style={styles.setText}>
            SET {currentSet}/{totalSets}
          </Text>
        </View>

        <View style={styles.scoreBadge}>
          <Text style={styles.scoreLabel}>FORM</Text>
          <Text style={styles.scoreValue}>{formScore}%</Text>
        </View>
      </View>

      {/* Main big rep number */}
      <View style={styles.repsRow}>
        <Text style={styles.repNumber}>{reps}</Text>
        <Text style={styles.targetReps}>/{targetReps}</Text>
        <Text style={styles.repsUnit}>REPS</Text>
      </View>

      {/* Bottom indicator: Movement phase and joint angle */}
      <View style={styles.bottomRow}>
        <View style={[styles.phaseTag, { backgroundColor: getPhaseBadgeColor() }]}>
          <Text style={styles.phaseTagText}>{phase}</Text>
        </View>

        <View style={styles.angleTag}>
          <Text style={styles.angleTagText}>{primaryAngle}°</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#E8EDF2',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  setBadge: {
    backgroundColor: '#F0F4F8',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.full,
  },
  setText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.mintGreen,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.full,
  },
  scoreLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#1E5E28',
    marginRight: 4,
  },
  scoreValue: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1E5E28',
  },
  repsRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginVertical: 4,
  },
  repNumber: {
    fontSize: 52,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -1,
  },
  targetReps: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textMuted,
    marginLeft: 2,
  },
  repsUnit: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textSecondary,
    marginLeft: 8,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
    gap: 8,
  },
  phaseTag: {
    paddingVertical: 3,
    paddingHorizontal: 12,
    borderRadius: BorderRadius.full,
  },
  phaseTagText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: 0.5,
  },
  angleTag: {
    backgroundColor: '#F0F4F8',
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.full,
  },
  angleTagText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.textSecondary,
  },
});
