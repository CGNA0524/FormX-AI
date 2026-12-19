import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Trophy, TrendingUp, Flame, Clock, Award, Activity, ShieldCheck } from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Shadows } from '../../src/constants/theme';
import { StatCard, PastelCard } from '../../src/components/Card';
import { SectionHeader } from '../../src/components/SectionHeader';
import { ProgressBar } from '../../src/components/ProgressBar';
import { api } from '../../src/services/api';
import { AnalyticsData } from '../../src/types';

export default function AnalyticsScreen() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'exercises' | 'records'>('overview');

  const loadAnalytics = async () => {
    try {
      const res = await api.getAnalytics();
      setData(res);
    } catch (e) {
      console.log('Error fetching analytics', e);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAnalytics();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Analytics & Trends</Text>
          <Text style={styles.subtitle}>
            Biomechanical consistency and personal records
          </Text>
        </View>

        {/* Top 3 Stat Cards */}
        <View style={styles.statsRow}>
          <StatCard
            label="FORM SCORE"
            value={`${data?.average_form_score?.toFixed(0) || 0}%`}
            backgroundColor={Colors.mintGreen}
            subtitle="Overall accuracy"
            icon={<ShieldCheck size={20} color="#185A24" />}
          />
          <StatCard
            label="TOTAL REPS"
            value={data?.total_reps || 0}
            backgroundColor={Colors.skyBlue}
            subtitle="Vision-verified"
            icon={<Award size={20} color="#1D536E" />}
          />
        </View>

        <View style={[styles.statsRow, { marginTop: Spacing.sm }]}>
          <StatCard
            label="DURATION"
            value={data?.total_minutes || 0}
            unit="mins"
            backgroundColor={Colors.softPink}
            subtitle="Time in motion"
            icon={<Clock size={20} color="#8A2B5B" />}
          />
          <StatCard
            label="ACTIVE STREAK"
            value={data?.current_streak_days || 0}
            unit="days"
            backgroundColor={Colors.softPeach}
            subtitle="Current streak"
            icon={<Flame size={20} color="#A04000" />}
          />
        </View>

        {/* Tab Switcher */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'overview' && styles.tabButtonActive]}
            onPress={() => setActiveTab('overview')}
          >
            <Text style={[styles.tabText, activeTab === 'overview' && styles.tabTextActive]}>
              Overview
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'exercises' && styles.tabButtonActive]}
            onPress={() => setActiveTab('exercises')}
          >
            <Text style={[styles.tabText, activeTab === 'exercises' && styles.tabTextActive]}>
              Exercises
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'records' && styles.tabButtonActive]}
            onPress={() => setActiveTab('records')}
          >
            <Text style={[styles.tabText, activeTab === 'records' && styles.tabTextActive]}>
              Personal Bests
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <View>
            <SectionHeader
              title="7-Day Motion Activity"
              subtitle="Minutes trained per day"
            />
            <PastelCard backgroundColor="#FFFFFF" style={styles.chartCard}>
              <View style={styles.chartContainer}>
                {data?.weekly_breakdown?.map((day, idx) => {
                  const maxMins = 40;
                  const percent = Math.min(100, Math.max(10, (day.minutes / maxMins) * 100));
                  const hasActivity = day.minutes > 0;
                  return (
                    <View key={idx} style={styles.chartCol}>
                      <Text style={styles.chartColValue}>
                        {day.minutes > 0 ? `${day.minutes}m` : ''}
                      </Text>
                      <View style={styles.chartTrack}>
                        <View
                          style={[
                            styles.chartBar,
                            {
                              height: `${percent}%`,
                              backgroundColor: hasActivity ? Colors.primaryBlue : '#EDF2F6',
                            },
                          ]}
                        />
                      </View>
                      <Text style={[styles.chartDayLabel, hasActivity && styles.chartDayLabelActive]}>
                        {day.day}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </PastelCard>

            {/* Form Score Trends */}
            <SectionHeader
              title="Form Score History"
              subtitle="Accuracy trajectory across recent sessions"
            />
            <PastelCard backgroundColor="#FFFFFF" style={styles.trendCard}>
              {data?.form_score_trends && data.form_score_trends.length > 0 ? (
                <View style={styles.trendList}>
                  {data.form_score_trends.map((t, idx) => (
                    <View key={idx} style={styles.trendRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.trendName}>{t.exercise_name}</Text>
                        <Text style={styles.trendDate}>{t.date_str}</Text>
                      </View>
                      <View style={styles.trendScoreBadge}>
                        <Text style={styles.trendScoreText}>{t.form_score.toFixed(0)}%</Text>
                      </View>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={styles.emptyNotice}>
                  Complete your first workout to record form trends.
                </Text>
              )}
            </PastelCard>
          </View>
        )}

        {/* Tab 2: Exercise Performance Breakdown */}
        {activeTab === 'exercises' && (
          <View>
            <SectionHeader
              title="Movement Mechanics"
              subtitle="Per-exercise accuracy and repetition volume"
            />
            {data?.exercise_performance && data.exercise_performance.length > 0 ? (
              <View style={styles.exercisePerfList}>
                {data.exercise_performance.map((ep, idx) => (
                  <PastelCard
                    key={idx}
                    backgroundColor="#FFFFFF"
                    style={styles.perfCard}
                  >
                    <View style={styles.perfHeader}>
                      <Text style={styles.perfName}>{ep.exercise_name}</Text>
                      <View style={styles.perfScorePill}>
                        <Text style={styles.perfScoreText}>{ep.avg_form_score.toFixed(0)}% Form</Text>
                      </View>
                    </View>
                    <View style={styles.perfMetaRow}>
                      <Text style={styles.perfMeta}>Total Reps: <Text style={styles.perfMetaBold}>{ep.total_reps}</Text></Text>
                      <Text style={styles.perfMeta}>Sets: <Text style={styles.perfMetaBold}>{ep.total_sets}</Text></Text>
                      <Text style={styles.perfMeta}>Best Set: <Text style={styles.perfMetaBold}>{ep.best_reps_single_set}</Text></Text>
                    </View>
                    <ProgressBar
                      progress={ep.avg_form_score / 100}
                      fillColor={Colors.primaryBlue}
                      height={6}
                      style={{ marginTop: 8 }}
                    />
                  </PastelCard>
                ))}
              </View>
            ) : (
              <PastelCard backgroundColor="#FFFFFF" style={styles.emptyCard}>
                <Activity size={28} color={Colors.textMuted} />
                <Text style={styles.emptyNotice}>
                  No exercise metrics logged yet. Start a session from the library!
                </Text>
              </PastelCard>
            )}
          </View>
        )}

        {/* Tab 3: Personal Bests */}
        {activeTab === 'records' && (
          <View>
            <SectionHeader
              title="Verified Milestones"
              subtitle="Database-backed personal achievements"
            />
            {data?.personal_bests && data.personal_bests.length > 0 ? (
              <View style={styles.recordsList}>
                {data.personal_bests.map((pb, idx) => (
                  <PastelCard
                    key={idx}
                    backgroundColor={Colors.skyBlue}
                    style={styles.recordCard}
                  >
                    <View style={styles.recordHeader}>
                      <Trophy size={18} color="#1D536E" />
                      <Text style={styles.recordCategory}>{pb.category}</Text>
                    </View>
                    <Text style={styles.recordValue}>{pb.value}</Text>
                    <Text style={styles.recordSubtitle}>
                      {pb.subtitle} {pb.date_achieved ? `• ${pb.date_achieved}` : ''}
                    </Text>
                  </PastelCard>
                ))}
              </View>
            ) : (
              <PastelCard backgroundColor="#FFFFFF" style={styles.emptyCard}>
                <Trophy size={28} color={Colors.textMuted} />
                <Text style={styles.emptyNotice}>
                  Train to set your first personal bests!
                </Text>
              </PastelCard>
            )}
          </View>
        )}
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
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.full,
    padding: 4,
    marginVertical: Spacing.md,
    borderWidth: 1,
    borderColor: '#E8ECF0',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: BorderRadius.full,
  },
  tabButtonActive: {
    backgroundColor: Colors.text,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  chartCard: {
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 130,
    paddingTop: 10,
  },
  chartCol: {
    alignItems: 'center',
    flex: 1,
  },
  chartColValue: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 4,
    height: 14,
  },
  chartTrack: {
    width: 14,
    height: 80,
    backgroundColor: '#F5F7FA',
    borderRadius: 7,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  chartBar: {
    width: '100%',
    borderRadius: 7,
  },
  chartDayLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    marginTop: 6,
  },
  chartDayLabelActive: {
    color: Colors.text,
  },
  trendCard: {
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
  },
  trendList: {
    gap: 12,
  },
  trendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
  },
  trendName: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
  },
  trendDate: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  trendScoreBadge: {
    backgroundColor: Colors.mintGreen,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.full,
  },
  trendScoreText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#185A24',
  },
  exercisePerfList: {
    gap: 10,
  },
  perfCard: {
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
  },
  perfHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  perfName: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  perfScorePill: {
    backgroundColor: Colors.skyBlue,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: BorderRadius.full,
  },
  perfScoreText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.text,
  },
  perfMetaRow: {
    flexDirection: 'row',
    gap: 14,
    marginVertical: 4,
  },
  perfMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  perfMetaBold: {
    fontWeight: '800',
    color: Colors.text,
  },
  recordsList: {
    gap: 10,
  },
  recordCard: {
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
  },
  recordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  recordCategory: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1D536E',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  recordValue: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -0.3,
  },
  recordSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    borderRadius: BorderRadius.xl,
  },
  emptyNotice: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginVertical: Spacing.sm,
  },
});
