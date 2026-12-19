import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TextInput,
  TouchableOpacity,
  Modal,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Search,
  Play,
  X,
  AlertCircle,
  Camera,
  Dumbbell,
  BookOpen,
  Sparkles,
  Video,
  CheckCircle2,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Shadows } from '../../src/constants/theme';
import { Button } from '../../src/components/Button';
import { ExerciseDemoPlayer } from '../../src/components/ExerciseDemoPlayer';
import { api } from '../../src/services/api';
import { ExerciseDefinition } from '../../src/types';

const CATEGORIES = ['All', 'Machines', 'Barbell (Rod)', 'Treadmill', 'Bodyweight', 'Dumbbell'];

export default function WorkoutsScreen() {
  const router = useRouter();
  const [exercises, setExercises] = useState<ExerciseDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [viewMode, setViewMode] = useState<'library' | 'demos'>('library');
  const [selectedExercise, setSelectedExercise] = useState<ExerciseDefinition | null>(null);
  const [visibleDemoIds, setVisibleDemoIds] = useState<Set<number>>(new Set());

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 30 }).current;
  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: Array<{ item?: any }> }) => {
      const next = new Set<number>();
      for (const v of viewableItems) {
        if (v.item?.id) next.add(v.item.id);
      }
      setVisibleDemoIds(next);
    },
    []
  );

  const loadExercises = async () => {
    setLoading(true);
    try {
      const data = await api.getExercises();
      setExercises(data);
    } catch (e) {
      console.error('Failed to load exercises:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExercises();
  }, []);

  const filteredExercises = exercises.filter((ex) => {
    const matchesSearch =
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.target_muscle_groups.some((m) => m.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (activeCategory === 'Machines') {
      return ex.equipment === 'Machine';
    } else if (activeCategory === 'Barbell (Rod)') {
      return ex.equipment === 'Barbell (Rod)';
    } else if (activeCategory === 'Treadmill') {
      return ex.equipment === 'Treadmill';
    } else if (activeCategory === 'Bodyweight') {
      return ex.equipment === 'Bodyweight' || ex.equipment === 'Mat';
    } else if (activeCategory === 'Dumbbell') {
      return ex.equipment === 'Dumbbell';
    }
    return true;
  });

  const getCardAccent = (slug: string) => {
    switch (slug) {
      case 'squats':
      case 'leg-press-machine':
      case 'barbell-squat':
        return { bg: Colors.skyBlue, badgeText: '#1A4B61' };
      case 'push-ups':
      case 'chest-press-machine':
      case 'barbell-bench-press':
        return { bg: Colors.softPink, badgeText: '#6B1D45' };
      case 'bicep-curls':
      case 'barbell-curl':
      case 'treadmill-run':
        return { bg: Colors.mintGreen, badgeText: '#1B5E26' };
      case 'lunges':
      case 'lat-pulldown':
      case 'cable-seated-row':
        return { bg: Colors.lavender, badgeText: '#3A317A' };
      case 'shoulder-press':
      case 'barbell-deadlift':
        return { bg: Colors.softPeach, badgeText: '#7A3B12' };
      case 'plank':
        return { bg: Colors.primaryBlue, badgeText: '#1A4B61' };
      default:
        return { bg: Colors.card, badgeText: Colors.text };
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Top Header */}
        <View style={styles.header}>
          <View style={styles.headerBadge}>
            <Sparkles size={13} color="#1A4B61" />
            <Text style={styles.headerBadgeText}>AI VISION LIBRARY</Text>
          </View>
          <Text style={styles.title}>Workouts & Form</Text>
          <Text style={styles.subtitle}>
            Select a movement for real-time joint & posture analysis
          </Text>
        </View>

        {/* Segmented Switcher: Exercise Library vs Sample Form Videos */}
        <View style={styles.modeSwitcher}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setViewMode('library')}
            style={[styles.modeTab, viewMode === 'library' && styles.modeTabActive]}
          >
            <Dumbbell size={16} color={viewMode === 'library' ? '#FFFFFF' : Colors.textSecondary} />
            <Text style={[styles.modeTabText, viewMode === 'library' && styles.modeTabTextActive]}>
              Exercises
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setViewMode('demos')}
            style={[styles.modeTab, viewMode === 'demos' && styles.modeTabActive]}
          >
            <Video size={16} color={viewMode === 'demos' ? '#FFFFFF' : Colors.textSecondary} />
            <Text style={[styles.modeTabText, viewMode === 'demos' && styles.modeTabTextActive]}>
              Sample Videos
            </Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={[styles.searchBar, Shadows.soft]}>
          <Search size={20} color={Colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search exercises or muscles..."
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity
              style={styles.clearBtn}
              onPress={() => setSearchQuery('')}
            >
              <X size={16} color={Colors.text} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Category Pills */}
        <View style={styles.categoryWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  activeOpacity={0.8}
                  onPress={() => setActiveCategory(cat)}
                  style={[
                    styles.categoryPill,
                    isSelected && styles.categoryPillActive,
                    !isSelected && Shadows.soft,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      isSelected && styles.categoryTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Exercises List or Sample Videos */}
        {loading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={Colors.text} />
            <Text style={styles.stateText}>Loading exercise library...</Text>
          </View>
        ) : filteredExercises.length === 0 ? (
          <View style={styles.centerState}>
            <Dumbbell size={40} color={Colors.textMuted} />
            <Text style={styles.stateTitle}>No exercises found</Text>
            <Text style={styles.stateText}>
              Try clearing your search or checking your backend connection.
            </Text>
            <Button
              title="Reload Exercises"
              onPress={loadExercises}
              variant="primary"
              size="md"
              style={{ marginTop: Spacing.md }}
            />
          </View>
        ) : viewMode === 'demos' ? (
          <FlatList
            data={filteredExercises}
            keyExtractor={(item) => `demo-${item.id}`}
            contentContainerStyle={styles.exerciseList}
            showsVerticalScrollIndicator={false}
            initialNumToRender={3}
            maxToRenderPerBatch={3}
            windowSize={5}
            removeClippedSubviews={true}
            viewabilityConfig={viewabilityConfig}
            onViewableItemsChanged={onViewableItemsChanged}
            renderItem={({ item: ex }) => {
              const accent = getCardAccent(ex.slug);
              return (
                <View style={[styles.demoSectionCard, Shadows.card]}>
                  <View style={styles.demoCardHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.demoCardTitle}>{ex.name}</Text>
                      <Text style={styles.demoCardSub}>
                        {ex.target_muscle_groups.slice(0, 3).join(' • ')}
                      </Text>
                    </View>
                    <View style={[styles.demoBadge, { backgroundColor: accent.bg }]}>
                      <Text style={[styles.demoBadgeText, { color: accent.badgeText }]}>
                        {ex.difficulty}
                      </Text>
                    </View>
                  </View>

                  {/* Animated 3D Coach Demo (only animates when visible on screen) */}
                  <ExerciseDemoPlayer
                    slug={ex.slug}
                    exerciseName={ex.name}
                    isVisible={visibleDemoIds.size === 0 ? ex.id === filteredExercises[0]?.id : visibleDemoIds.has(ex.id)}
                  />

                  {/* Key Form Points & Explanation */}
                  <View style={styles.demoPointsBox}>
                    <Text style={styles.demoPointsHeader}>PERFECT FORM CHECKPOINTS</Text>
                    {ex.instructions.slice(0, 3).map((step, i) => (
                      <View key={i} style={styles.demoPointRow}>
                        <CheckCircle2 size={15} color="#185A24" style={{ marginTop: 2 }} />
                        <Text style={styles.demoPointText}>{step}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.cardActionsRow}>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      style={styles.startCtaButton}
                      onPress={() => router.push(`/workout/${ex.slug}`)}
                    >
                      <Play size={16} color="#FFFFFF" fill="#FFFFFF" />
                      <Text style={styles.startCtaText}>Try With AI Camera</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={[styles.guideButton, { borderWidth: 1, borderColor: '#E5EAF0' }]}
                      onPress={() => setSelectedExercise(ex)}
                    >
                      <BookOpen size={16} color={Colors.text} />
                      <Text style={styles.guideButtonText}>Full Guide</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }}
          />
        ) : (
          <FlatList
            data={filteredExercises}
            keyExtractor={(item) => `ex-${item.id}`}
            contentContainerStyle={styles.exerciseList}
            showsVerticalScrollIndicator={false}
            initialNumToRender={5}
            maxToRenderPerBatch={5}
            windowSize={5}
            removeClippedSubviews={true}
            renderItem={({ item: ex }) => {
              const accent = getCardAccent(ex.slug);
              return (
                <View
                  style={[
                    styles.exerciseCard,
                    { backgroundColor: accent.bg },
                    Shadows.card,
                  ]}
                >
                  {/* Hero Image Banner */}
                  {ex.thumbnail_url ? (
                    <View style={styles.thumbnailContainer}>
                      <Image
                        source={{ uri: ex.thumbnail_url }}
                        style={styles.thumbnailImage}
                        resizeMode="cover"
                      />
                      <View style={styles.thumbnailOverlay} />
                      <View style={styles.floatingBadgesRow}>
                        <View style={styles.glassBadge}>
                          <Text style={[styles.glassBadgeText, { color: accent.badgeText }]}>
                            {ex.difficulty.toUpperCase()}
                          </Text>
                        </View>
                        <View style={styles.glassBadge}>
                          <Text style={styles.glassBadgeSubText}>
                            {ex.equipment}
                          </Text>
                        </View>
                      </View>
                    </View>
                  ) : null}

                  {/* Card Body */}
                  <View style={styles.cardBody}>
                    <Text style={styles.exerciseName}>{ex.name}</Text>
                    <Text style={styles.exerciseDesc} numberOfLines={2}>
                      {ex.description}
                    </Text>

                    {/* Muscle Target Chips */}
                    <View style={styles.musclesRow}>
                      {ex.target_muscle_groups.slice(0, 4).map((m, i) => (
                        <View key={i} style={styles.muscleChip}>
                          <Text style={styles.muscleChipText}>{m}</Text>
                        </View>
                      ))}
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.cardActionsRow}>
                      <TouchableOpacity
                        activeOpacity={0.85}
                        style={styles.startCtaButton}
                        onPress={() => router.push(`/workout/${ex.slug}`)}
                      >
                        <Play size={16} color="#FFFFFF" fill="#FFFFFF" />
                        <Text style={styles.startCtaText}>Start AI Session</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        activeOpacity={0.8}
                        style={styles.guideButton}
                        onPress={() => setSelectedExercise(ex)}
                      >
                        <BookOpen size={16} color={Colors.text} />
                        <Text style={styles.guideButtonText}>Form Guide</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            }}
          />
        )}

        {/* Detailed Exercise Modal */}
        {selectedExercise && (
          <Modal
            animationType="slide"
            transparent={true}
            visible={!!selectedExercise}
            onRequestClose={() => setSelectedExercise(null)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                {/* Modal Header */}
                <View style={styles.modalHeader}>
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={styles.modalTitle}>{selectedExercise.name}</Text>
                    <Text style={styles.modalSubtitle}>
                      {selectedExercise.equipment} • {selectedExercise.difficulty}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.modalCloseButton}
                    onPress={() => setSelectedExercise(null)}
                  >
                    <X size={20} color={Colors.text} />
                  </TouchableOpacity>
                </View>

                <ScrollView
                  contentContainerStyle={styles.modalScroll}
                  showsVerticalScrollIndicator={false}
                >
                  <Text style={[styles.detailSectionTitle, { marginTop: 0 }]}>
                    ANIMATED FORM DEMONSTRATION
                  </Text>
                  <ExerciseDemoPlayer
                    slug={selectedExercise.slug}
                    exerciseName={selectedExercise.name}
                    compact
                  />

                  <Text style={styles.detailSectionTitle}>OVERVIEW</Text>
                  <Text style={styles.detailBodyText}>
                    {selectedExercise.description}
                  </Text>

                  <Text style={styles.detailSectionTitle}>TARGET MUSCLE GROUPS</Text>
                  <View style={styles.musclesRow}>
                    {selectedExercise.target_muscle_groups.map((m, i) => (
                      <View key={i} style={styles.muscleChipActive}>
                        <Text style={styles.muscleChipActiveText}>{m}</Text>
                      </View>
                    ))}
                  </View>

                  <Text style={styles.detailSectionTitle}>CAMERA SETUP GUIDANCE</Text>
                  <View style={styles.infoCard}>
                    <Camera size={20} color="#1A4B61" />
                    <Text style={styles.infoCardText}>
                      {selectedExercise.camera_positioning}
                    </Text>
                  </View>

                  <Text style={styles.detailSectionTitle}>STEP-BY-STEP INSTRUCTIONS</Text>
                  {selectedExercise.instructions.map((step, idx) => (
                    <View key={idx} style={styles.stepRow}>
                      <View style={styles.stepNumberBadge}>
                        <Text style={styles.stepNumberText}>{idx + 1}</Text>
                      </View>
                      <Text style={styles.stepText}>{step}</Text>
                    </View>
                  ))}

                  <Text style={styles.detailSectionTitle}>COMMON MISTAKES TO AVOID</Text>
                  {selectedExercise.common_mistakes.map((m, idx) => (
                    <View key={idx} style={styles.mistakeCard}>
                      <View style={styles.mistakeTitleRow}>
                        <AlertCircle size={17} color="#D93025" />
                        <Text style={styles.mistakeTitle}>{m.mistake}</Text>
                      </View>
                      <Text style={styles.mistakeCorrection}>
                        Correction: {m.correction}
                      </Text>
                    </View>
                  ))}
                </ScrollView>

                {/* Modal Footer Start Button */}
                <View style={styles.modalFooter}>
                  <Button
                    title={`Start ${selectedExercise.name}`}
                    onPress={() => {
                      const slug = selectedExercise.slug;
                      setSelectedExercise(null);
                      router.push(`/workout/${slug}`);
                    }}
                    variant="primary"
                    size="lg"
                    icon={<Play size={18} color={Colors.text} fill={Colors.text} />}
                  />
                </View>
              </View>
            </View>
          </Modal>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  modeSwitcher: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.full,
    padding: 4,
    borderWidth: 1,
    borderColor: '#E5EAF0',
    marginBottom: Spacing.sm,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: BorderRadius.full,
    gap: 6,
  },
  modeTabActive: {
    backgroundColor: Colors.text,
  },
  modeTabText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  modeTabTextActive: {
    color: '#FFFFFF',
  },
  demoSectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#E8ECF0',
  },
  demoCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  demoCardTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -0.3,
  },
  demoCardSub: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  demoBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.full,
  },
  demoBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  demoPointsBox: {
    marginTop: 14,
    backgroundColor: '#F8FAFC',
    borderRadius: BorderRadius.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  demoPointsHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 0.7,
    marginBottom: 2,
  },
  demoPointRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  demoPointText: {
    flex: 1,
    fontSize: 13,
    color: Colors.text,
    lineHeight: 19,
    fontWeight: '500',
  },
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },
  header: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: Colors.skyBlue,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.full,
    gap: 5,
    marginBottom: 6,
  },
  headerBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1A4B61',
    letterSpacing: 0.7,
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -0.7,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.textSecondary,
    marginTop: 4,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.full,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E5EAF0',
    marginBottom: Spacing.sm,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
    fontWeight: '600',
  },
  clearBtn: {
    padding: 4,
    backgroundColor: '#F0F3F6',
    borderRadius: 12,
  },
  categoryWrapper: {
    flexGrow: 0,
    marginBottom: Spacing.md,
  },
  categoryScroll: {
    gap: 10,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  categoryPill: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: BorderRadius.full,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5EAF0',
  },
  categoryPillActive: {
    backgroundColor: Colors.text,
    borderColor: Colors.text,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  centerState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  stateTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
    marginTop: Spacing.sm,
  },
  stateText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
  },
  exerciseList: {
    gap: 18,
    paddingBottom: 36,
  },
  exerciseCard: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.7)',
  },
  thumbnailContainer: {
    width: '100%',
    height: 156,
    position: 'relative',
    backgroundColor: '#E2E8F0',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(20, 26, 32, 0.18)',
  },
  floatingBadgesRow: {
    position: 'absolute',
    top: 12,
    left: 14,
    right: 14,
    flexDirection: 'row',
    gap: 8,
  },
  glassBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: BorderRadius.full,
  },
  glassBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  glassBadgeSubText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  cardBody: {
    padding: Spacing.md,
  },
  exerciseName: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  exerciseDesc: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  musclesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  muscleChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: BorderRadius.full,
  },
  muscleChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text,
  },
  cardActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  startCtaButton: {
    flex: 1.3,
    backgroundColor: Colors.text,
    borderRadius: BorderRadius.full,
    paddingVertical: 13,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  startCtaText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  guideButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: BorderRadius.full,
    paddingVertical: 13,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  guideButtonText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    height: '88%',
    padding: Spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -0.4,
  },
  modalSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  modalCloseButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F0F3F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalHeroImage: {
    width: '100%',
    height: 180,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.sm,
  },
  modalScroll: {
    paddingBottom: 24,
  },
  detailSectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 0.8,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  detailBodyText: {
    fontSize: 15,
    color: Colors.text,
    lineHeight: 22,
  },
  muscleChipActive: {
    backgroundColor: Colors.skyBlue,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: BorderRadius.full,
  },
  muscleChipActiveText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#F3FAFD',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.skyBlue,
    gap: 10,
    alignItems: 'center',
  },
  infoCardText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 10,
  },
  stepNumberBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.primaryBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
  },
  stepNumberText: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.text,
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  mistakeCard: {
    backgroundColor: '#FFF8F7',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: '#FEE4E2',
    marginBottom: 10,
  },
  mistakeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  mistakeTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#D93025',
  },
  mistakeCorrection: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginLeft: 23,
    lineHeight: 18,
  },
  modalFooter: {
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F5',
  },
});
