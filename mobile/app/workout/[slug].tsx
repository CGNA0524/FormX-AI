import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Camera as CameraIcon,
  CheckCircle,
  Clock,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Shadows } from '../../src/constants/theme';
import { RepCounterDisplay } from '../../src/components/RepCounterDisplay';
import { FeedbackBanner } from '../../src/components/FeedbackBanner';
import { SkeletonOverlay } from '../../src/components/SkeletonOverlay';
import { LivePoseCamera, CameraPoseStatus } from '../../src/components/LivePoseCamera';
import { Button } from '../../src/components/Button';
import { createStateMachine, BaseStateMachine } from '../../src/engine/stateMachines';
import { evaluateCameraPositioning, PositioningGuidance } from '../../src/engine/positioning';
import { FormScoreCalculator } from '../../src/engine/FormScoreCalculator';
import { api } from '../../src/services/api';
import { ExerciseSlug, NormalizedLandmarks, RepCounterResult, FormFeedback } from '../../src/types';

export default function WorkoutSessionScreen() {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const rawSlug = slug || 'squats';

  const [exerciseSlug, setExerciseSlug] = useState<ExerciseSlug>(
    ([
      'squats',
      'push-ups',
      'bicep-curls',
      'lunges',
      'shoulder-press',
      'plank',
      'chest-press-machine',
      'lat-pulldown',
      'leg-press-machine',
      'cable-seated-row',
      'barbell-squat',
      'barbell-bench-press',
      'barbell-deadlift',
      'barbell-curl',
      'treadmill-run',
    ].includes(rawSlug)
      ? (rawSlug as ExerciseSlug)
      : 'squats')
  );
  const [exerciseId, setExerciseId] = useState<number>(1);
  const [planId, setPlanId] = useState<number | null>(null);
  const [sessionTitle, setSessionTitle] = useState<string>(rawSlug.toUpperCase().replace(/-/g, ' '));
  const [totalSets, setTotalSets] = useState<number>(3);
  const [targetRepsPerSet, setTargetRepsPerSet] = useState<number>(rawSlug === 'push-ups' ? 8 : 10);

  // Camera state
  const [facing, setFacing] = useState<'front' | 'back'>('front');
  const [cameraStatus, setCameraStatus] = useState<CameraPoseStatus>('initializing');

  // Workout state
  const [workoutState, setWorkoutState] = useState<'setup' | 'active' | 'resting' | 'paused'>('setup');
  const [currentSet, setCurrentSet] = useState(1);

  // Rep tracking and feedback
  const [repResult, setRepResult] = useState<RepCounterResult>({
    currentReps: 0,
    phase: 'START',
    feedback: null,
    currentFormScore: 100,
    primaryAngle: 170,
    isRepCompleted: false,
    isPoseConfident: true,
    bodyVisibilityScore: 95,
  });

  const [activeFeedback, setActiveFeedback] = useState<FormFeedback | null>(null);
  const [positioning, setPositioning] = useState<PositioningGuidance>({
    isReady: false,
    score: 0,
    status: 'error',
    message: 'Waiting for camera & body detection...',
    missingLandmarks: ['all'],
    distanceAssessment: 'unknown',
  });

  // Timers
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [restSeconds, setRestSeconds] = useState(45);
  const stateMachineRef = useRef<BaseStateMachine>(createStateMachine(exerciseSlug));
  const [landmarks, setLandmarks] = useState<NormalizedLandmarks | null>(null);

  // Cumulative session data for completion screen
  const sessionStartTimeRef = useRef<Date>(new Date());
  const setsDataRef = useRef<any[]>([]);
  const allFeedbackRef = useRef<FormFeedback[]>([]);

  useEffect(() => {
    stateMachineRef.current = createStateMachine(exerciseSlug);
  }, [exerciseSlug]);

  useEffect(() => {
    async function resolveMetadata() {
      try {
        const ex = await api.getExercise(rawSlug);
        if (ex) {
          setExerciseId(ex.id);
          setExerciseSlug(ex.slug);
          setSessionTitle(ex.name);
          return;
        }
      } catch {
        // Not a single exercise slug; try resolving as a workout plan
      }
      try {
        const plan = await api.getWorkoutPlan(rawSlug);
        if (plan) {
          setPlanId(plan.id);
          setSessionTitle(plan.title);
          const firstEx = plan.exercises?.[0];
          if (firstEx?.exercise) {
            setExerciseId(firstEx.exercise.id);
            setExerciseSlug(firstEx.exercise.slug);
            setTotalSets(firstEx.target_sets || 3);
            setTargetRepsPerSet(firstEx.target_reps || 10);
          }
        }
      } catch {
        // Fallback to default state
      }
    }
    resolveMetadata();
  }, [rawSlug]);

  // Workout timer
  useEffect(() => {
    let interval: any = null;
    if (workoutState === 'active') {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else if (workoutState === 'resting') {
      interval = setInterval(() => {
        setRestSeconds((prev) => {
          if (prev <= 1) {
            // Rest ended, resume next set
            setWorkoutState('active');
            stateMachineRef.current.reset();
            return 45;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [workoutState]);

  // Real-time pose detection callback (only fires from actual camera frames)
  const handleLandmarks = useCallback(
    (detectedFrame: NormalizedLandmarks | null) => {
      setLandmarks(detectedFrame);

      if (workoutState === 'setup') {
        const guidance = evaluateCameraPositioning(detectedFrame, exerciseSlug);
        setPositioning(guidance);
      } else if (workoutState === 'active') {
        const result = stateMachineRef.current.update(detectedFrame);
        setRepResult(result);

        if (result.feedback) {
          setActiveFeedback(result.feedback);
          allFeedbackRef.current.push(result.feedback);
        }

        if (result.currentReps >= targetRepsPerSet && result.isRepCompleted) {
          handleSetComplete(result.currentReps, result.currentFormScore);
        }
      }
    },
    [workoutState, exerciseSlug, targetRepsPerSet]
  );

  const handleSetComplete = (completedReps: number, setScore: number) => {
    setsDataRef.current.push({
      set_number: currentSet,
      reps: completedReps,
      duration_seconds: elapsedSeconds,
      form_score: setScore,
      feedback_log: stateMachineRef.current.getFeedbackLog(),
    });

    if (currentSet < totalSets) {
      setCurrentSet((prev) => prev + 1);
      setWorkoutState('resting');
      setRestSeconds(45);
    } else {
      // All sets completed! Finish session
      finishWorkoutSession();
    }
  };

  const finishWorkoutSession = async () => {
    const totalReps = setsDataRef.current.reduce((acc, s) => acc + s.reps, repResult.currentReps);
    const avgScore = stateMachineRef.current.getAverageScore();
    const duration = elapsedSeconds;
    const calories = Math.round(duration * 0.14 * (exerciseSlug === 'squats' ? 1.2 : 1.0));

    // Calculate explainable form score breakdown
    const formBreakdown = FormScoreCalculator.calculate(
      exerciseSlug,
      totalReps,
      duration,
      allFeedbackRef.current,
      repResult.primaryAngle
    );

    // Save session to backend
    try {
      await api.recordSession({
        plan_id: planId,
        exercise_id: exerciseId,
        session_title: `${sessionTitle} Session`,
        session_type: planId ? 'plan' : 'single_exercise',
        status: 'completed',
        started_at: sessionStartTimeRef.current.toISOString(),
        ended_at: new Date().toISOString(),
        duration_seconds: duration,
        total_reps: totalReps,
        total_sets: currentSet,
        estimated_calories: calories,
        average_form_score: formBreakdown.finalScore,
        form_breakdown: formBreakdown,
        session_exercises: [
          {
            exercise_id: exerciseId,
            order_index: 1,
            completed_sets: currentSet,
            completed_reps: totalReps,
            target_sets: totalSets,
            target_reps: targetRepsPerSet,
            average_form_score: formBreakdown.finalScore,
            sets: setsDataRef.current,
          },
        ],
        feedback_events: allFeedbackRef.current.map((f, i) => ({
          exercise_id: exerciseId,
          timestamp_offset_seconds: i * 3.0,
          category: f.category,
          message: f.message,
          joint_measured: f.joint,
          measured_value: f.measuredAngle,
        })),
      });
    } catch (e) {
      console.log('Recorded locally, backend sync note:', e);
    }

    // Navigate to completion celebration screen
    router.replace({
      pathname: '/completion',
      params: {
        exerciseName: sessionTitle,
        durationSeconds: String(duration),
        totalReps: String(totalReps),
        totalSets: String(currentSet),
        calories: String(calories),
        formScore: String(formBreakdown.finalScore),
        romScore: String(formBreakdown.rangeOfMotionScore),
        alignScore: String(formBreakdown.alignmentScore),
        stabilityScore: String(formBreakdown.stabilityScore),
        explanation: formBreakdown.explanation,
      },
    });
  };

  const handleQuit = () => {
    const exitWorkout = () => {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/(tabs)');
      }
    };

    if (Platform.OS === 'web') {
      const confirmed =
        typeof window !== 'undefined'
          ? window.confirm('Exit Workout?\nAre you sure you want to end this workout session?')
          : true;
      if (confirmed) {
        exitWorkout();
      }
      return;
    }

    Alert.alert(
      'Exit Workout?',
      'Are you sure you want to end this workout session? Current progress will be stopped.',
      [
        { text: 'Keep Training', style: 'cancel' },
        { text: 'Exit', style: 'destructive', onPress: exitWorkout },
      ]
    );
  };

  const toggleCameraFacing = () => {
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <View style={styles.container}>
      {/* Real Camera Preview + MediaPipe Pose Detection */}
      <LivePoseCamera
        facing={facing}
        isActive={workoutState === 'setup' || workoutState === 'active'}
        onLandmarks={handleLandmarks}
        onStatusChange={(status) => setCameraStatus(status)}
      />

      {/* Dark overlay for optimal skeleton & pastel contrast */}
      <View style={styles.cameraDarkScrim} pointerEvents="none" />

      {/* Real-time Skeleton Overlay */}
      <SkeletonOverlay
        landmarks={landmarks}
        width={screenWidth}
        height={screenHeight}
        isMirrored={facing === 'front'}
      />

      <SafeAreaView style={styles.uiOverlay} pointerEvents="box-none">
        {/* Top Control Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.iconCircleButton}
            onPress={handleQuit}
          >
            <X size={20} color={Colors.text} />
          </TouchableOpacity>

          <View style={styles.timerBadge}>
            <Clock size={15} color={Colors.text} />
            <Text style={styles.timerText}>{formatTimer(elapsedSeconds)}</Text>
          </View>

          <TouchableOpacity
            style={styles.iconCircleButton}
            onPress={toggleCameraFacing}
          >
            <RotateCcw size={18} color={Colors.text} />
          </TouchableOpacity>
        </View>

        {/* Setup Stage Guidance */}
        {workoutState === 'setup' && (
          <View style={styles.setupCardContainer} pointerEvents="box-none">
            <View style={[styles.setupCard, Shadows.card]}>
              <View style={styles.setupBadge}>
                <CameraIcon size={16} color="#185A24" />
                <Text style={styles.setupBadgeText}>CAMERA POSITIONING</Text>
              </View>

              <Text style={styles.setupTitle}>
                {positioning.message}
              </Text>
              <Text style={styles.setupSubtitle}>
                Ensure your full body from head to feet is inside the camera view.
              </Text>

              <Button
                title="Start Exercise"
                onPress={() => setWorkoutState('active')}
                variant="mint"
                size="lg"
                style={{ marginTop: Spacing.md }}
              />
            </View>
          </View>
        )}

        {/* Resting Stage Overlay */}
        {workoutState === 'resting' && (
          <View style={styles.restCardContainer}>
            <View style={[styles.restCard, Shadows.card]}>
              <Text style={styles.restTitle}>Set {currentSet - 1} Complete! 🎉</Text>
              <Text style={styles.restSubtitle}>Take a breath and recover</Text>

              <View style={styles.restCountdownCircle}>
                <Text style={styles.restCountdownNumber}>{restSeconds}</Text>
                <Text style={styles.restCountdownUnit}>SEC</Text>
              </View>

              <Button
                title="Skip Rest"
                onPress={() => {
                  setWorkoutState('active');
                  stateMachineRef.current.reset();
                }}
                variant="secondary"
                size="md"
                style={{ marginTop: Spacing.md }}
              />
            </View>
          </View>
        )}

        {/* Active & Paused Stage HUD */}
        {(workoutState === 'active' || workoutState === 'paused') && (
          <View style={styles.activeHudContainer}>
            {/* Real-time coaching feedback banner */}
            <FeedbackBanner
              feedback={workoutState === 'paused' ? null : activeFeedback}
              guidanceMessage={workoutState === 'paused' ? 'Workout Paused' : repResult.guidanceMessage}
            />

            {/* Bottom Rep Counter and Controls */}
            <View style={styles.bottomHud}>
              <RepCounterDisplay
                reps={repResult.currentReps}
                targetReps={targetRepsPerSet}
                currentSet={currentSet}
                totalSets={totalSets}
                phase={repResult.phase}
                formScore={repResult.currentFormScore}
                primaryAngle={repResult.primaryAngle}
              />

              <View style={styles.controlsRow}>
                <TouchableOpacity
                  style={styles.pauseButton}
                  onPress={() => setWorkoutState(workoutState === 'paused' ? 'active' : 'paused')}
                >
                  {workoutState === 'paused' ? (
                    <Play size={18} color={Colors.text} />
                  ) : (
                    <Pause size={18} color={Colors.text} />
                  )}
                  <Text style={styles.finishWorkoutButtonText}>
                    {workoutState === 'paused' ? 'Resume' : 'Pause'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.finishSetButton}
                  onPress={() => handleSetComplete(repResult.currentReps, repResult.currentFormScore)}
                >
                  <CheckCircle size={18} color="#FFFFFF" />
                  <Text style={styles.finishSetButtonText}>Complete Set</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.finishWorkoutButton}
                  onPress={finishWorkoutSession}
                >
                  <Text style={styles.finishWorkoutButtonText}>Finish Workout</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1418',
  },
  darkCameraBackground: {
    backgroundColor: '#151C22',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraDarkScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(15, 20, 24, 0.35)',
  },
  permissionPrompt: {
    alignItems: 'center',
    padding: Spacing.lg,
  },
  permissionPromptText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 12,
    textAlign: 'center',
  },
  uiOverlay: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.xs,
  },
  iconCircleButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: BorderRadius.full,
    gap: 6,
  },
  timerText: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
  },
  setupCardContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  setupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
  },
  setupBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.mintGreen,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
    marginBottom: Spacing.xs,
  },
  setupBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#185A24',
  },
  setupTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -0.4,
  },
  setupSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  restCardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
  },
  restCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    width: '90%',
  },
  restTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.text,
  },
  restSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  restCountdownCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.mintGreen,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: Spacing.md,
  },
  restCountdownNumber: {
    fontSize: 36,
    fontWeight: '900',
    color: '#185A24',
  },
  restCountdownUnit: {
    fontSize: 11,
    fontWeight: '800',
    color: '#185A24',
  },
  activeHudContainer: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: Spacing.md,
  },
  bottomHud: {
    paddingHorizontal: Spacing.md,
    gap: 10,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  pauseButton: {
    backgroundColor: Colors.skyBlue,
    borderRadius: BorderRadius.lg,
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  finishSetButton: {
    flex: 1,
    backgroundColor: '#34A853',
    borderRadius: BorderRadius.lg,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  finishSetButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  finishWorkoutButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: BorderRadius.lg,
    paddingVertical: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  finishWorkoutButtonText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
});
