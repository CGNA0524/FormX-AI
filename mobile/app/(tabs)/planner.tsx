import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Calendar as CalendarIcon, CheckCircle2, Clock, Plus, ChevronLeft, ChevronRight, Play } from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Shadows } from '../../src/constants/theme';
import { PastelCard } from '../../src/components/Card';
import { Button } from '../../src/components/Button';
import { api } from '../../src/services/api';
import { WorkoutPlan } from '../../src/types';

export default function PlannerScreen() {
  const router = useRouter();
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    Promise.all([
      api.getWorkoutPlans().catch(() => []),
      api.getSessions(20).catch(() => []),
    ]).then(([p, s]) => {
      setPlans(p);
      setSessions(s);
    });
  }, []);

  // Generate 7 days for current week view
  const currentWeekDays = [];
  const startOfWeek = new Date(selectedDate);
  const dayIndex = startOfWeek.getDay(); // 0 is Sun
  startOfWeek.setDate(startOfWeek.getDate() - (dayIndex === 0 ? 6 : dayIndex - 1));

  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(d.getDate() + i);
    currentWeekDays.push(d);
  }

  const isSameDay = (d1: Date, d2: Date) => {
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  };

  const getSessionsForDate = (date: Date) => {
    return sessions.filter((s) => {
      const sDate = new Date(s.started_at);
      return isSameDay(sDate, date);
    });
  };

  const selectedDateSessions = getSessionsForDate(selectedDate);
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Workout Planner</Text>
          <Text style={styles.subtitle}>
            Weekly routine & completed sessions
          </Text>
        </View>

        {/* Month Selector Bar */}
        <View style={styles.monthRow}>
          <Text style={styles.monthText}>
            {selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </Text>
          <View style={styles.navRow}>
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => {
                const prev = new Date(selectedDate);
                prev.setDate(prev.getDate() - 7);
                setSelectedDate(prev);
              }}
            >
              <ChevronLeft size={18} color={Colors.text} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.navButton}
              onPress={() => {
                const next = new Date(selectedDate);
                next.setDate(next.getDate() + 7);
                setSelectedDate(next);
              }}
            >
              <ChevronRight size={18} color={Colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Weekly Pastel Day Strip */}
        <View style={styles.weekStrip}>
          {currentWeekDays.map((date, idx) => {
            const isSelected = isSameDay(date, selectedDate);
            const hasWorkout = getSessionsForDate(date).length > 0;
            const isToday = isSameDay(date, new Date());

            return (
              <TouchableOpacity
                key={idx}
                activeOpacity={0.8}
                onPress={() => setSelectedDate(date)}
                style={[
                  styles.dayCard,
                  isSelected && styles.dayCardSelected,
                  isToday && !isSelected && styles.dayCardToday,
                ]}
              >
                <Text
                  style={[
                    styles.dayName,
                    isSelected && styles.dayNameSelected,
                  ]}
                >
                  {dayNames[idx]}
                </Text>
                <Text
                  style={[
                    styles.dayNumber,
                    isSelected && styles.dayNumberSelected,
                  ]}
                >
                  {date.getDate()}
                </Text>
                {hasWorkout ? (
                  <View style={styles.workoutIndicatorDot} />
                ) : (
                  <View style={styles.emptyIndicatorDot} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Selected Day Schedule / Activity */}
        <View style={styles.scheduleHeaderRow}>
          <Text style={styles.sectionTitle}>
            {isSameDay(selectedDate, new Date())
              ? 'Today\'s Schedule'
              : selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </Text>
        </View>

        {/* Display completed sessions for this date */}
        {selectedDateSessions.length > 0 ? (
          <View style={styles.sessionCardsList}>
            {selectedDateSessions.map((session, idx) => (
              <PastelCard
                key={idx}
                backgroundColor={Colors.mintGreen}
                style={styles.completedSessionCard}
              >
                <View style={styles.sessionHeaderRow}>
                  <View style={styles.completedBadge}>
                    <CheckCircle2 size={14} color="#185A24" />
                    <Text style={styles.completedBadgeText}>COMPLETED</Text>
                  </View>
                  <Text style={styles.scoreText}>
                    Form Score: {session.average_form_score?.toFixed(0)}%
                  </Text>
                </View>
                <Text style={styles.sessionTitle}>{session.session_title}</Text>
                <Text style={styles.sessionMeta}>
                  {Math.floor(session.duration_seconds / 60)} mins • {session.total_reps} reps • {session.total_sets} sets
                </Text>
              </PastelCard>
            ))}
          </View>
        ) : (
          <PastelCard backgroundColor="#FFFFFF" style={styles.emptyCard}>
            <CalendarIcon size={32} color={Colors.textMuted} />
            <Text style={styles.emptyCardTitle}>No workouts logged yet</Text>
            <Text style={styles.emptyCardSubtitle}>
              Select a routine below to train and log your AI form score today.
            </Text>
          </PastelCard>
        )}

        {/* Recommended Routines to Schedule */}
        <View style={[styles.scheduleHeaderRow, { marginTop: Spacing.lg }]}>
          <Text style={styles.sectionTitle}>Recommended Routines</Text>
        </View>

        <View style={styles.plansContainer}>
          {plans.map((p) => (
            <TouchableOpacity
              key={p.id}
              activeOpacity={0.85}
              onPress={() => router.push(`/workout/${p.slug}`)}
              style={[
                styles.planItem,
                { backgroundColor: p.card_color || Colors.skyBlue },
                Shadows.soft,
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.planItemTitle}>{p.title}</Text>
                <Text style={styles.planItemMeta}>
                  {p.estimated_duration_mins} mins • {p.difficulty} • {p.exercises.length} exercises
                </Text>
              </View>
              <View style={styles.playIconBadge}>
                <Play size={14} color="#FFFFFF" fill="#FFFFFF" />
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
  header: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  monthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  monthText: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.text,
  },
  navRow: {
    flexDirection: 'row',
    gap: 8,
  },
  navButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8ECF0',
  },
  weekStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  dayCard: {
    flex: 1,
    marginHorizontal: 2,
    paddingVertical: 10,
    borderRadius: BorderRadius.lg,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EAEFF2',
  },
  dayCardSelected: {
    backgroundColor: Colors.primaryBlue,
    borderColor: '#3B7A99',
  },
  dayCardToday: {
    borderColor: Colors.skyBlue,
    borderWidth: 1.5,
  },
  dayName: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  dayNameSelected: {
    color: Colors.text,
  },
  dayNumber: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
  },
  dayNumberSelected: {
    color: Colors.text,
  },
  workoutIndicatorDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#2E7D32',
    marginTop: 6,
  },
  emptyIndicatorDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'transparent',
    marginTop: 6,
  },
  scheduleHeaderRow: {
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
  },
  sessionCardsList: {
    gap: 10,
  },
  completedSessionCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
  },
  sessionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: BorderRadius.full,
  },
  completedBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#185A24',
  },
  scoreText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#185A24',
  },
  sessionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.text,
  },
  sessionMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 4,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    borderRadius: BorderRadius.xl,
  },
  emptyCardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
    marginTop: Spacing.sm,
  },
  emptyCardSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 240,
  },
  plansContainer: {
    gap: 10,
  },
  planItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  planItemTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
  },
  planItemMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  playIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.text,
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 2,
  },
});
