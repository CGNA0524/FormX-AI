import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { Colors, BorderRadius, Spacing, Shadows } from '../constants/theme';

interface PastelCardProps {
  children: React.ReactNode;
  backgroundColor?: string;
  style?: ViewStyle;
  onPress?: () => void;
}

export const PastelCard: React.FC<PastelCardProps> = ({
  children,
  backgroundColor = Colors.card,
  style,
  onPress,
}) => {
  const CardContainer = onPress ? TouchableOpacity : View;

  return (
    <CardContainer
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor },
        Shadows.card,
        style,
      ]}
    >
      {children}
    </CardContainer>
  );
};

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  subtitle?: string;
  backgroundColor?: string;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  unit,
  subtitle,
  backgroundColor = Colors.skyBlue,
  icon,
  style,
}) => {
  return (
    <View style={[styles.statCard, { backgroundColor }, Shadows.soft, style]}>
      <View style={styles.statHeader}>
        <Text style={styles.statLabel}>{label}</Text>
        {icon && <View style={styles.iconContainer}>{icon}</View>}
      </View>
      <View style={styles.valueRow}>
        <Text style={styles.statValue}>{value}</Text>
        {unit ? <Text style={styles.statUnit}>{unit}</Text> : null}
      </View>
      {subtitle ? <Text style={styles.statSubtitle}>{subtitle}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#F0F3F5',
  },
  statCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    flex: 1,
    minWidth: 120,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  iconContainer: {
    opacity: 0.85,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 2,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text,
  },
  statUnit: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginLeft: 4,
  },
  statSubtitle: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 4,
  },
});
