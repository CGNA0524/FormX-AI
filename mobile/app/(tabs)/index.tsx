import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Play, Flame, Award, Clock, ArrowRight, Zap, Target } from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Shadows } from '../../src/constants/theme';
import { StatCard, PastelCard } from '../../src/components/Card';
import { SectionHeader } from '../../src/components/SectionHeader';
import { ProgressBar } from '../../src/components/ProgressBar';
import { api } from '../../src/services/api';
import { storage } from '../../src/services/storage';
import { WorkoutPlan, AnalyticsData } from '../../src/types';

export default function HomeScreen() {
  const router = useRouter();
  const [userName, setUserName] = useState('Athlete');
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [recentSessions, setRecentSessions] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const user = await storage.getUser();
      if (user && user.full_name) {
        setUserName(user.full_name.split(' ')[0]);
      }

      const [plansData, analyticsData, sessionsData] = await Promise.all([
        api.getWorkoutPlans().catch(() => []),
        api.getAnalytics().catch(() => null),
        api.getSessions(3).catch(() => []),
      ]);

      setPlans(plansData);
      setAnalytics(analyticsData);
      setRecentSessions(sessionsData);
    } catch (e) {
      console.log('Error loading dashboard data', e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const todayPlan = plans.length > 0 ? plans[0] : null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Top Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greetingText}>HELLO, {userName.toUpperCase()} 👋</Text>
            <Text style={styles.titleText}>Let's train with form</Text>
          </View>
          <TouchableOpacity
            style={styles.avatarButton}
            onPress={() => router.push('/(tabs)/profile')}
          >
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitials}>{userName[0] || 'A'}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Today's Featured Workout Pastel Card */}
        {todayPlan ? (
          <PastelCard
            backgroundColor={todayPlan.card_color || Colors.skyBlue}
            style={styles.todayCard}
          >
            <View style={styles.todayBadge}>
              <Text style={styles.todayBadgeText}>TODAY'S WORKOUT</Text>
            </View>

            <Text style={styles.todayTitle}>{todayPlan.title}</Text>
            <Text style={styles.todaySubtitle}>
              {todayPlan.subtitle || todayPlan.description}
            </Text>

            <View style={styles.todayMetaRow}>
              <View style={styles.metaItem}>
                <Clock size={16} color={Colors.textSecondary} />
                <Text style={styles.metaText}>
                  {todayPlan.estimated_duration_mins} mins
                </Text>
              </View>
              <View style={styles.metaItem}>
                <Target size={16} color={Colors.textSecondary} />
                <Text style={styles.metaText}>
                  {todayPlan.exercises.length} Exercises
                </Text>
              </View>
              <View style={styles.metaItem}>
                <Zap size={16} color={Colors.textSecondary} />
                <Text style={styles.metaText}>{todayPlan.difficulty}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.startWorkoutButton}
              activeOpacity={0.8}
              onPress={() => router.push(`/workout/${todayPlan.slug}`)}
            >
              <Text style={styles.startWorkoutButtonText}>Start Session</Text>
              <View style={styles.playIconCircle}>
                <Play size={16} color="#FFFFFF" fill="#FFFFFF" />
              </View>
            </TouchableOpacity>
          </PastelCard>
        ) : null}

        {/* Quick Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard
            label="STREAK"
            value={analytics ? analytics.current_streak_days : 0}
            unit="days"
            backgroundColor={Colors.mintGreen}
            icon={<Flame size={20} color="#2A6B37" />}
          />
          <StatCard
            label="MINUTES"
            value={analytics ? analytics.total_minutes : 0}
            unit="min"
            backgroundColor={Colors.softPink}
            icon={<Clock size={20} color="#8A2B5B" />}
          />
          <StatCard
            label="AI REPS"
            value={analytics ? analytics.total_reps : 0}
            unit="reps"
            backgroundColor={Colors.lavender}
            icon={<Award size={20} color="#453B8A" />}
          />
        </View>

        {/* Weekly Activity Progress */}
        <SectionHeader
          title="Weekly Progress"
          subtitle="FormX AI motion cadence"
          actionTitle="Details"
          onAction={() => router.push('/(tabs)/analytics')}
        />

        <PastelCard backgroundColor="#FFFFFF" style={styles.weeklyCard}>
          <View style={styles.weeklyBarsRow}>
            {analytics?.weekly_breakdown?.map((item, idx) => {
              const maxMins = 45;
              const barHeightPercent = Math.min(100, Math.max(12, (item.minutes / maxMins) * 100));
              const hasActivity = item.minutes > 0;
              return (
                <View key={idx} style={styles.barColumn}>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: `${barHeightPercent}%`,
                          backgroundColor: hasActivity ? Colors.primaryBlue : '#F0F3F6',
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.barDayLabel, hasActivity && styles.activeBarLabel]}>
                    {item.day[0]}
                  </Text>
                </View>
              );
            }) || (
              <Text style={styles.emptyText}>Loading activity data...</Text>
            )}
          </View>
        </PastelCard>

        {/* Quick Start Single Exercises */}
        <SectionHeader
          title="Quick Form Check"
          subtitle="Instant computer vision analysis"
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScroll}
        >
          {[
            { name: 'Squats', slug: 'squats', bg: Colors.skyBlue, reps: '10 reps' },
            { name: 'Push-Ups', slug: 'push-ups', bg: Colors.softPink, reps: '8 reps' },
            { name: 'Bicep Curls', slug: 'bicep-curls', bg: Colors.mintGreen, reps: '12 reps' },
            { name: 'Lunges', slug: 'lunges', bg: Colors.lavender, reps: '10 reps' },
            { name: 'Shoulder Press', slug: 'shoulder-press', bg: Colors.softPeach, reps: '10 reps' },
            { name: 'Plank', slug: 'plank', bg: Colors.primaryBlue, reps: '30s hold' },
          ].map((item, idx) => (
            <TouchableOpacity
              key={idx}
              activeOpacity={0.8}
              onPress={() => router.push(`/workout/${item.slug}`)}
              style={[styles.quickCard, { backgroundColor: item.bg }, Shadows.soft]}
            >
              <View style={styles.quickCardHeader}>
                <Text style={styles.quickName}>{item.name}</Text>
                <ArrowRight size={16} color={Colors.text} />
              </View>
              <Text style={styles.quickTarget}>{item.reps}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Structured Workout Plans */}
        <SectionHeader
          title="Training Routines"
          subtitle="Multi-exercise guided workouts"
          actionTitle="All Plans"
          onAction={() => router.push('/(tabs)/workouts')}
        />

        <View style={styles.plansList}>
          {plans.slice(1, 4).map((plan) => (
            <TouchableOpacity
              key={plan.id}
              activeOpacity={0.85}
              onPress={() => router.push(`/workout/${plan.slug}`)}
              style={[
                styles.planCardItem,
                { backgroundColor: plan.card_color || Colors.skyBlue },
                Shadows.soft,
              ]}
            >
              <View style={styles.planCardContent}>
                <View style={styles.planDifficultyBadge}>
                  <Text style={styles.planDifficultyText}>{plan.difficulty}</Text>
                </View>
                <Text style={styles.planTitle}>{plan.title}</Text>
                <Text style={styles.planDesc} numberOfLines={2}>
                  {plan.description}
                </Text>
                <View style={styles.planFooterRow}>
                  <Text style={styles.planMeta}>
                    {plan.estimated_duration_mins} mins • {plan.exercises.length} movements
                  </Text>
                  <ArrowRight size={18} color={Colors.text} />
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  greetingText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 0.8,
  },
  titleText: {
    fontSize: 26,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -0.6,
    marginTop: 2,
  },
  avatarButton: {
    padding: 2,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primaryBlue,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  avatarInitials: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.text,
  },
  todayCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  todayBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.xs,
  },
  todayBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: 0.5,
  },
  todayTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -0.4,
  },
  todaySubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  todayMetaRow: {
    flexDirection: 'row',
    gap: 16,
    marginVertical: Spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  startWorkoutButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.full,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  startWorkoutButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
  },
  playIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.text,
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: Spacing.sm,
  },
  weeklyCard: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  weeklyBarsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 100,
    paddingTop: 10,
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
  },
  barTrack: {
    width: 14,
    height: 74,
    backgroundColor: '#F5F7FA',
    borderRadius: 7,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 7,
  },
  barDayLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    marginTop: 6,
  },
  activeBarLabel: {
    color: Colors.text,
  },
  emptyText: {
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: 'center',
    width: '100%',
  },
  horizontalScroll: {
    gap: 12,
    paddingRight: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  quickCard: {
    width: 135,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    justifyContent: 'space-between',
  },
  quickCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quickName: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
  },
  quickTarget: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 18,
  },
  plansList: {
    gap: 12,
    marginTop: Spacing.xs,
  },
  planCardItem: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
  },
  planCardContent: {
    gap: 4,
  },
  planDifficultyBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: BorderRadius.full,
    marginBottom: 2,
  },
  planDifficultyText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.text,
  },
  planTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
  },
  planDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  planFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  planMeta: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
});
