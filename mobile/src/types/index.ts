export interface Landmark {
  x: number;          // Normalized [0, 1]
  y: number;          // Normalized [0, 1]
  z?: number;         // Normalized depth
  visibility?: number;// Confidence [0, 1]
}

export interface NormalizedLandmarks {
  [name: string]: Landmark;
}

export type ExerciseSlug = 
  | 'squats' 
  | 'push-ups' 
  | 'bicep-curls' 
  | 'lunges' 
  | 'shoulder-press' 
  | 'plank'
  | 'chest-press-machine'
  | 'lat-pulldown'
  | 'leg-press-machine'
  | 'cable-seated-row'
  | 'barbell-squat'
  | 'barbell-bench-press'
  | 'barbell-deadlift'
  | 'barbell-curl'
  | 'treadmill-run'
  | 'dumbbell-bench-press'
  | 'incline-dumbbell-press'
  | 'dumbbell-chest-fly'
  | 'one-arm-dumbbell-row'
  | 'dumbbell-lateral-raise'
  | 'dumbbell-front-raise'
  | 'arnold-press'
  | 'hammer-curl'
  | 'concentration-curl'
  | 'dumbbell-tricep-extension'
  | 'dumbbell-goblet-squat'
  | 'dumbbell-romanian-deadlift'
  | 'dumbbell-calf-raise'
  | 'incline-barbell-press'
  | 'barbell-bent-over-row'
  | 'barbell-overhead-press'
  | 'barbell-skull-crusher'
  | 'barbell-hip-thrust'
  | 'barbell-romanian-deadlift'
  | 'pec-deck-fly'
  | 'machine-shoulder-press'
  | 'machine-lateral-raise'
  | 'leg-extension-machine'
  | 'leg-curl-machine'
  | 'tricep-pushdown-cable'
  | 'cable-face-pull'
  | 'ab-crunch-machine'
  | 'pull-ups'
  | 'parallel-bar-dips'
  | 'glute-bridges'
  | (string & {});

export type MovementPhase = 
  | 'START' 
  | 'ECCENTRIC' 
  | 'INFLECTION' 
  | 'CONCENTRIC' 
  | 'COMPLETE'
  | 'INVALID';

export interface FormFeedback {
  category: 'positive' | 'correction' | 'positioning' | 'tracking';
  message: string;
  joint?: string;
  measuredAngle?: number;
  scoreDeduction?: number;
  timestamp: number;
}

export interface RepCounterResult {
  currentReps: number;
  phase: MovementPhase;
  feedback: FormFeedback | null;
  currentFormScore: number;
  primaryAngle: number;
  secondaryAngle?: number;
  isRepCompleted: boolean;
  isPoseConfident: boolean;
  bodyVisibilityScore: number;
  guidanceMessage?: string;
}

export interface ExerciseDefinition {
  id: number;
  slug: ExerciseSlug;
  name: string;
  thumbnail_url?: string;
  description: string;
  target_muscle_groups: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  equipment: string;
  instructions: string[];
  starting_position: string;
  movement_phases: string[];
  common_mistakes: Array<{ mistake: string; correction: string }>;
  relevant_landmarks: string[];
  camera_positioning: string;
  angle_criteria?: Record<string, number>;
}

export interface WorkoutPlan {
  id: number;
  slug: string;
  title: string;
  subtitle?: string;
  description: string;
  difficulty: string;
  estimated_duration_mins: number;
  target_muscles: string[];
  tags: string[];
  is_featured: boolean;
  card_color: string;
  exercises: Array<{
    id: number;
    plan_id: number;
    exercise_id: number;
    order_index: number;
    target_sets: number;
    target_reps: number;
    rest_seconds: number;
    exercise?: ExerciseDefinition;
  }>;
}

export interface UserProfile {
  id: number;
  user_id: number;
  fitness_goal: string;
  experience_level: string;
  workout_duration_pref: number;
  preferred_days: string[];
  height_cm: number;
  weight_kg: number;
  avatar_url?: string;
}

export interface DailyActivity {
  day: string;
  date_str: string;
  minutes: number;
  workouts_count: number;
  reps_count: number;
  avg_form_score: number;
}

export interface AnalyticsData {
  total_workouts: number;
  total_minutes: number;
  total_reps: number;
  estimated_calories_total: number;
  current_streak_days: number;
  weekly_minutes: number;
  monthly_minutes: number;
  average_form_score: number;
  weekly_breakdown: DailyActivity[];
  exercise_performance: Array<{
    exercise_name: string;
    slug: string;
    total_reps: number;
    total_sets: number;
    avg_form_score: number;
    best_reps_single_set: number;
  }>;
  form_score_trends: Array<{
    session_id: number;
    date_str: string;
    form_score: number;
    exercise_name: string;
  }>;
  personal_bests: Array<{
    category: string;
    value: string;
    subtitle: string;
    date_achieved?: string;
  }>;
}

export interface AchievementItem {
  id: number;
  code: string;
  title: string;
  description: string;
  icon_name: string;
  category: string;
  threshold: number;
  badge_color: string;
  unlocked: boolean;
  unlocked_at?: string;
}
