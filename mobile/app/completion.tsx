import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Trophy, CheckCircle, Flame, Clock, Award, Sparkles, ArrowRight } from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Shadows } from '../src/constants/theme';
import { PastelCard, StatCard } from '../src/components/Card';
import { Button } from '../src/components/Button';
import { ProgressBar } from '../src/components/ProgressBar';
import { api } from '../src/services/api';

export default function WorkoutCompletionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    exerciseName: string;
    durationSeconds: string;
    totalReps: string;
    totalSets: string;
    calories: string;
    formScore: string;
    romScore: string;
    alignScore: string;
    stabilityScore: string;
    explanation: string;
  }>();

  const [aiSummary, setAiSummary] = useState<string>('');
  const [nextFocus, setNextFocus] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState<boolean>(true);

  const durationSec = parseInt(params.durationSeconds || '0', 10);
  const totalReps = parseInt(params.totalReps || '0', 10);
  const totalSets = parseInt(params.totalSets || '1', 10);
  const calories = parseInt(params.calories || '0', 10);
  const formScore = parseFloat(params.formScore || '90');
  const romScore = parseFloat(params.romScore || '92');
  const alignScore = parseFloat(params.alignScore || '90');
  const stabilityScore = parseFloat(params.stabilityScore || '88');

  useEffect(() => {
    async function fetchSummary() {
      setLoadingAi(true);
      try {
        const res = await api.generateAISummary({
          exercises: [{ name: params.exerciseName || 'Form Workout', reps: totalReps, sets: totalSets }],
          total_reps: totalReps,
          total_sets: totalSets,
          duration_seconds: durationSec,
          form_score: formScore,
          feedback_messages: ['Stable cadence', 'Clean inflection'],
          user_goal: 'Strength',
        });
        if (res) {
          setAiSummary(res.summary || params.explanation);
          setNextFocus(res.next_session_focus || 'Focus on controlled eccentric cadence.');
        }
      } catch {
        setAiSummary(
          params.explanation ||
            `Completed ${totalReps} total repetitions with a ${formScore.toFixed(0)}% computer-vision movement score.`
        );
        setNextFocus('Maintain consistent joint angle depth on final repetitions.');
      } finally {
        setLoadingAi(false);
      }
    }
    fetchSummary();
  }, []);

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Celebration Header */}
        <View style={styles.header}>
          <View style={styles.trophyCircle}>
            <Trophy size={40} color="#185A24" />
          </View>
          <Text style={styles.completionTitle}>Workout Completed!</Text>
          <Text style={styles.completionSubtitle}>
            {params.exerciseName || 'Workout'} logged with computer vision analysis
          </Text>
        </View>

        {/* Primary Form Score Card */}
        <PastelCard backgroundColor={Colors.mintGreen} style={styles.scoreHeroCard}>
          <View style={styles.scoreHeroRow}>
            <View>
              <Text style={styles.scoreHeroLabel}>OVERALL FORM ACCURACY</Text>
              <Text style={styles.scoreHeroValue}>{formScore.toFixed(0)}%</Text>
            </View>
            <View style={styles.scoreBadgeCircle}>
              <CheckCircle size={32} color="#185A24" />
            </View>
          </View>

          {/* Sub-score breakdowns */}
          <View style={styles.subScoresContainer}>
            <View style={styles.subScoreItem}>
              <View style={styles.subScoreLabelRow}>
                <Text style={styles.subScoreLabel}>Range of Motion</Text>
                <Text style={styles.subScoreVal}>{romScore.toFixed(0)}%</Text>
              </View>
              <ProgressBar progress={romScore / 100} fillColor="#185A24" height={6} />
            </View>

            <View style={styles.subScoreItem}>
              <View style={styles.subScoreLabelRow}>
                <Text style={styles.subScoreLabel}>Joint Alignment</Text>
                <Text style={styles.subScoreVal}>{alignScore.toFixed(0)}%</Text>
              </View>
              <ProgressBar progress={alignScore / 100} fillColor="#185A24" height={6} />
            </View>

            <View style={styles.subScoreItem}>
              <View style={styles.subScoreLabelRow}>
                <Text style={styles.subScoreLabel}>Stability & Tempo</Text>
                <Text style={styles.subScoreVal}>{stabilityScore.toFixed(0)}%</Text>
              </View>
              <ProgressBar progress={stabilityScore / 100} fillColor="#185A24" height={6} />
            </View>
          </View>
        </PastelCard>

        {/* Workout Stats Grid */}
        <View style={styles.statsRow}>
          <StatCard
            label="DURATION"
            value={formatDuration(durationSec)}
            backgroundColor={Colors.skyBlue}
            icon={<Clock size={18} color="#1D536E" />}
          />
          <StatCard
            label="TOTAL REPS"
            value={totalReps}
            backgroundColor={Colors.softPink}
            icon={<Award size={18} color="#8A2B5B" />}
          />
          <StatCard
            label="EST. CALORIES"
            value={calories}
            unit="kcal"
            backgroundColor={Colors.softPeach}
            icon={<Flame size={18} color="#A04000" />}
          />
        </View>

        {/* AI Biomechanics Coaching Summary */}
        <PastelCard backgroundColor="#FFFFFF" style={styles.aiCard}>
          <View style={styles.aiHeader}>
            <View style={styles.aiBadge}>
              <Sparkles size={14} color="#796BE6" />
              <Text style={styles.aiBadgeText}>AI BIOMECHANICS COACH</Text>
            </View>
          </View>

          <Text style={styles.aiSummaryText}>
            {aiSummary || 'Analyzing logged joint trajectory angles...'}
          </Text>

          {nextFocus ? (
            <View style={styles.nextFocusBox}>
              <Text style={styles.nextFocusTitle}>NEXT SESSION FOCUS</Text>
              <Text style={styles.nextFocusText}>{nextFocus}</Text>
            </View>
          ) : null}
        </PastelCard>

        {/* Return Button */}
        <Button
          title="Back to Home Dashboard"
          onPress={() => router.replace('/(tabs)')}
          variant="primary"
          size="lg"
          style={{ marginTop: Spacing.lg }}
          icon={<ArrowRight size={18} color={Colors.text} />}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    padding: Spacing.md,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginVertical: Spacing.md,
  },
  trophyCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.mintGreen,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  completionTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -0.6,
  },
  completionSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  scoreHeroCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  scoreHeroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  scoreHeroLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#185A24',
    letterSpacing: 0.6,
  },
  scoreHeroValue: {
    fontSize: 48,
    fontWeight: '900',
    color: '#185A24',
    letterSpacing: -1,
  },
  scoreBadgeCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  subScoresContainer: {
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(24, 90, 36, 0.15)',
    paddingTop: Spacing.sm,
  },
  subScoreItem: {
    gap: 4,
  },
  subScoreLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  subScoreLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#185A24',
  },
  subScoreVal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#185A24',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: Spacing.md,
  },
  aiCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.lavender,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.full,
  },
  aiBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#3C3080',
    letterSpacing: 0.5,
  },
  aiSummaryText: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
    marginVertical: Spacing.xs,
  },
  nextFocusBox: {
    backgroundColor: '#F7FAFC',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.skyBlue,
  },
  nextFocusTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 0.6,
  },
  nextFocusText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    marginTop: 2,
  },
});
