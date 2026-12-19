# FormX AI — Technical Codebase Audit Report

> **Audit Scope:** Complete inspection of source code, dependencies, configuration, database models, API endpoints, computer vision pipeline, UI components, and test suites in `c:\Users\NC\Desktop\FORM X AI`.  
> **Current Project State:** Full-stack AI-powered workout form analyzer built with **React Native / Expo SDK 58** and **Python FastAPI + MediaPipe**, featuring **real-time pose estimation** on both Web (`@mediapipe/tasks-vision` WASM/GPU) and Mobile (`expo-camera` streaming to `POST /api/v1/pose/detect` powered by `mediapipe==1.5.0` & OpenCV), **45 seeded exercises** across Dumbbell, Barbell (Rod), Machine, Bodyweight, and Treadmill categories, **9 exercise state machines**, **3D-shaded animated demos + MP4 video playback**, and **SQLite-backed analytics & achievements**.

---

## 1. Project Overview

* **Exact Project Purpose:** **FormX AI** (*"Move Smarter. Train Better."*) is a cross-platform mobile and web fitness application that analyzes workout posture in real time, counts repetitions using biomechanical joint-angle state machines, provides live form-correction cues, and tracks longitudinal workout analytics.
* **Problem It Solves:** Addresses improper exercise technique, manual rep-counting errors, lack of equipment-specific form guidance, and fragmented workout tracking by combining real-time computer vision pose detection, animated 3D form demonstrations, explainable form scoring, and structured workout analytics.
* **Target Users:** Gym-goers, home-workout athletes, beginners, and intermediate lifters training with **Dumbbells**, **Barbells (Rods)**, **Gym Machines**, **Bodyweight**, or **Treadmills**.
* **How the Complete Application Works (End-to-End):**
  1. **Onboarding & Auth:** `mobile/app/index.tsx` checks `AsyncStorage` flags to route users through a 3-step `mobile/app/onboarding.tsx` flow and JWT authentication (`mobile/app/(auth)/login.tsx` / `register.tsx`), including 1-tap guest access (`POST /api/v1/auth/guest`).
  2. **Navigation & Discovery:** Authenticated users land in a 5-tab layout (`mobile/app/(tabs)/_layout.tsx`): **Home**, **Workouts** (45 exercises with search, equipment filters, **Sample Videos** tab, and **Form Guide** modal), **Planner** (weekly calendar), **Analytics** (trends & personal bests), and **Profile** (settings & achievements).
  3. **Sample Form Demos (`ExerciseDemoPlayer.tsx`):** Users can preview exercises in the **Sample Videos** tab or **Form Guide** modal using either real reference MP4 video (`mobile/assets/videos/shoulder-press.mp4`) or 3D-shaded anatomical SVG animations with neon-green target-muscle highlights, live phase/angle badges, Play/Pause, and 0.5x Slow Motion controls.
  4. **Live Camera Pose Detection (`workout/[slug].tsx`):**
     - **On Web (`LivePoseCamera.web.tsx`):** Captures webcam via `getUserMedia` and runs `@mediapipe/tasks-vision` `PoseLandmarker` (`pose_landmarker_lite.task`) directly in the browser.
     - **On Mobile (`LivePoseCamera.tsx`):** Captures silent compressed frames via `expo-camera` (`skipProcessing: true`, `quality: 0.15`, `shutterSound: false`) and sends them to `POST /api/v1/pose/detect`, where OpenCV auto-orients the frame and Python `mediapipe==1.5.0` extracts 13 body landmarks.
  5. **Kinematics, Rep Counting & Persistence:** Real landmarks drive `SkeletonOverlay.tsx`, `evaluateCameraPositioning()`, 3-point angle calculations (`angles.ts`), and exercise state machines (`stateMachines/`). On completion, `FormScoreCalculator` computes a 0–100 breakdown, `POST /api/v1/workouts/sessions` saves records to SQLite and unlocks achievements, and `completion.tsx` displays the coaching summary from `POST /api/v1/ai/summary`.

---

## 2. Technology Stack (Verified from Config & Installed Environments)

| Layer | Technology | Declared / Installed Version | Evidence File |
|---|---|---|---|
| **Mobile Framework** | React Native + Expo | `expo@~58.1.4`, `react-native@0.88.2`, `react@19.3.0` | `mobile/package.json` |
| **Language (Mobile)** | TypeScript | `~6.0.3` (strict mode enabled) | `mobile/tsconfig.json` |
| **Routing & Navigation** | Expo Router | `~58.1.1` (typed routes) | `mobile/package.json`, `mobile/app.json` |
| **Camera & Graphics** | `expo-camera`, `react-native-svg`, `react-native-reanimated`, `react-native-worklets`, `lucide-react-native` | `~58.0.15`, `15.16.0`, `4.7.1`, `^0.460.0` | `mobile/package.json` |
| **Local Storage** | `@react-native-async-storage/async-storage` | `2.2.0` | `mobile/src/services/storage.ts` |
| **Computer Vision (Web)** | `@mediapipe/tasks-vision` (runtime browser ES module) | `^0.10.34` (CDN runtime `0.10.21`) | `mobile/src/components/LivePoseCamera.web.tsx` |
| **Computer Vision (Backend)** | `mediapipe`, `opencv-python-headless`, `pillow` | `mediapipe==1.5.0`, `opencv==5.1.0.95`, `pillow==13.0.0` | `backend_venv`, `backend/app/api/v1/endpoints/pose.py` |
| **Backend Framework** | Python + FastAPI + Uvicorn | Python `3.14.0`, `fastapi==0.165.0`, `uvicorn==0.55.0` | `backend_venv`, `backend/requirements.txt` |
| **ORM & Validation** | SQLAlchemy + Pydantic + pydantic-settings | `SQLAlchemy==2.1.9`, `pydantic==2.14.4`, `pydantic-settings==2.16.3` | `backend/app/database/session.py` |
| **Auth & Security** | PyJWT + bcrypt (with PBKDF2-HMAC-SHA256 fallback) | `PyJWT==2.15.1`, `bcrypt==5.0.0` | `backend/app/core/security.py` |
| **Database** | SQLite (`sqlite:///./formx.db`) | File-backed SQLite (`formx.db`) | `backend/app/core/config.py` |
| **External AI API** | Google Gemini (`gemini-1.5-flash` via `httpx==0.29.0`) | Optional (`GEMINI_API_KEY=""` by default; deterministic fallback active) | `backend/app/services/ai_service.py` |
| **Testing Tools** | `pytest` + `httpx` (FastAPI `TestClient`), `tsc` + Node.js | `pytest==9.2.0`, Node `v24.12.0` | `backend/tests/test_api.py`, `mobile/tests/engine.test.ts` |

---

## 3. Features Audit

| Feature Name | What It Does | Status | Relevant Source Files | Evidence from Code |
|---|---|---|---|---|
| **Authentication & Guest Mode** | Register, login, JWT bearer auth, `GET /me`, 1-tap guest user creation | **Complete** | `backend/app/api/v1/endpoints/auth.py`, `backend/app/core/security.py`, `mobile/app/(auth)/login.tsx` | Bcrypt + PBKDF2 hashing, HS256 JWT tokens, tested in `test_guest_auth` & `test_login_demo_user`. |
| **Real-Time Web Pose Detection** | Browser webcam capture + `@mediapipe/tasks-vision` GPU `PoseLandmarker` | **Complete** | `mobile/src/components/LivePoseCamera.web.tsx` | Extracts 13 landmarks at ~18 fps with `object-fit: cover` coordinate alignment. |
| **Real-Time Mobile Pose Detection** | Native `expo-camera` silent capture -> OpenCV rotation -> Python MediaPipe | **Complete** | `mobile/src/components/LivePoseCamera.tsx`, `backend/app/api/v1/endpoints/pose.py` | `POST /api/v1/pose/detect` runs `pose_landmarker_lite.task` on 384px-resized frames. |
| **Exercise Library (45 Exercises)** | Search, equipment filters (Machines, Barbell, Treadmill, Bodyweight, Dumbbell), virtualized `FlatList` | **Complete** | `mobile/app/(tabs)/workouts.tsx`, `backend/seed_data.py`, `backend/extra_exercises.py` | 45 seeded exercises verified in SQLite (`Dumbbell`: 15, `Machine`: 12, `Barbell (Rod)`: 10, `Bodyweight/Mat`: 7, `Treadmill`: 1). |
| **Sample Videos & 3D Form Demos** | Plays MP4 reference video (`shoulder-press.mp4`) + 3D-shaded anatomical SVG animations | **Complete** | `mobile/src/components/ExerciseDemoPlayer.tsx`, `mobile/assets/videos/shoulder-press.mp4` | Includes Play/Pause, 0.5x Slow-Mo, phase/angle pills, and offscreen `isVisible` pausing. |
| **Joint-Angle & Smoothing Engine** | 3-point vector dot-product angles, trunk vertical angle, EMA filter | **Complete** | `mobile/src/engine/angles.ts` | `calculateThreePointAngle` (`minVisibility=0.3`), `calculateTrunkVerticalAngle`, `AngleSmoother`. |
| **Rep Counting State Machines** | 9 movement-pattern FSMs covering all 45 exercises + null-angle phase preservation | **Complete** | `mobile/src/engine/stateMachines/` | Squats, PushUps, BicepCurls, Lunges, ShoulderPress, ShoulderRaise, Deadlift, Plank, Treadmill. |
| **Camera Positioning Assistant** | Checks missing joints, vertical span (`0.35–0.94`), and frame clipping | **Complete** | `mobile/src/engine/positioning.ts` | Evaluates real landmarks from `LivePoseCamera`. |
| **Explainable Form Score** | 0–100 score weighted across ROM (35%), Alignment (30%), Stability (20%), Cadence (15%) | **Complete** | `mobile/src/engine/FormScoreCalculator.ts` | Deterministic deductions logged per session and displayed on `completion.tsx`. |
| **Workout Session & Controls** | Active timer, Pause/Resume, set progression, 45s rest countdown, skip rest, web/native exit | **Complete** | `mobile/app/workout/[slug].tsx` | Resolves exercise & plan slugs dynamically; handles both `window.confirm` (web) and `Alert.alert` (native). |
| **Multi-Exercise Sequential Plans** | Transitioning sequentially across multiple exercises inside a single `WorkoutPlan` | **Partial** | `mobile/app/workout/[slug].tsx` | Resolves the first exercise of a `WorkoutPlan` dynamically, but does not yet auto-advance to exercise 2/3 in the same session. |
| **Onboarding & Profile Settings** | 3-step onboarding; profile edit; notification toggles | **Partial** | `mobile/app/onboarding.tsx`, `mobile/app/(tabs)/profile.tsx` | Profile edit syncs to backend (`PUT /users/profile`); onboarding & notification switch remain local state. |
| **Analytics & Personal Bests** | Weekly minutes, streaks, per-exercise performance, form trends, personal bests | **Complete** | `backend/app/services/analytics_service.py`, `mobile/app/(tabs)/analytics.tsx` | All metrics aggregated from SQLite `WorkoutSession` and `SessionExercise` rows. |
| **Achievements System** | 7 milestone/rep/form badges unlocked automatically on session completion | **Complete** | `backend/app/services/workout_service.py`, `backend/app/api/v1/endpoints/achievements.py` | Evaluates total sessions, total reps, and `>= 90.0` form score. |
| **AI Workout Summary** | Post-workout coaching summary via Gemini 1.5 Flash or deterministic fallback | **Complete** | `backend/app/services/ai_service.py`, `backend/app/api/v1/endpoints/ai.py` | Calls Gemini REST API if `GEMINI_API_KEY` is set; otherwise runs `generate_deterministic_summary`. |
| **Recommendation Engine** | Rule-based plan & exercise focus recommendation | **Partial** | `backend/app/services/recommendation_service.py` | Implemented at `GET /api/v1/workouts/recommendations` and tested, not yet wired to mobile Home UI. |

---

## 4. AI/ML & Computer Vision

* **Which AI/ML Models Are Actually Used:**
  * **Pose Estimation:** **MediaPipe Pose Landmarker (`pose_landmarker_lite.task`)** running in two environments:
    1. **Web Browser:** `@mediapipe/tasks-vision` (`PoseLandmarker`, GPU delegate, `runningMode: 'VIDEO'`).
    2. **Backend (for Native Mobile):** Python `mediapipe==1.5.0` (`mp.tasks.python.vision.PoseLandmarker`, `RunningMode.IMAGE`) at `POST /api/v1/pose/detect`.
  * **Generative AI (Optional):** Google **Gemini 1.5 Flash** (`gemini-1.5-flash` via `httpx`) in `ai_service.py` when `GEMINI_API_KEY` is configured; deterministic biomechanical summary fallback when unset.
* **Body Landmark Detection:**
  * Extracts 13 normalized `[0, 1]` landmarks (`nose`, `left/right_shoulder`, `left/right_elbow`, `left/right_wrist`, `left/right_hip`, `left/right_knee`, `left/right_ankle`) with `(x, y, z, visibility)`.
* **Joint-Angle Calculations (`mobile/src/engine/angles.ts`):**
  * `calculateThreePointAngle(A, B, C, minVisibility=0.3)` computes the interior angle via 2D vector dot product with `[-1.0, 1.0]` cosine clamping.
  * `calculateTrunkVerticalAngle(shoulder, hip)` computes torso lean via `atan2(|dx|, |dy|)`.
  * `AngleSmoother` applies Exponential Moving Average (EMA) filtering (`alpha = 0.4–0.5`).
* **Repetition Counting & Form Feedback (`mobile/src/engine/stateMachines/`):**
  * **Rule-Based Finite State Machines (FSMs)** with hysteresis thresholds and null-angle phase preservation (holding state on occluded frames instead of resetting):
    * `SquatStateMachine` (Squats, Goblet Squat, Barbell Squat, Leg Press, Leg Extension/Curl, Calf Raise)
    * `PushUpStateMachine` (Push-Ups, Chest Press, Bench Press, Incline Press, Dips, Tricep Extensions/Pushdowns, Skull Crushers)
    * `BicepCurlStateMachine` (Bicep/Hammer/Concentration/Barbell Curls, Lat Pulldown, Seated/Bent-Over/One-Arm Rows, Pull-Ups, Face Pulls)
    * `LungeStateMachine` (Lunges)
    * `ShoulderPressStateMachine` (Dumbbell/Barbell/Machine Shoulder Press, Arnold Press)
    * `ShoulderRaiseStateMachine` (Lateral/Front Raises, Chest Fly, Pec Deck)
    * `DeadliftStateMachine` (Deadlift, RDLs, Hip Thrust, Glute Bridges, Ab Crunch Machine)
    * `PlankTracker` (Isometric hold duration in seconds)
    * `TreadmillTracker` (Running/jogging stride cadence & upright posture)
  * `BaseStateMachine.createFeedback()` enforces a `2200 ms` feedback cooldown.
* **Exercise Recognition & Model Training:** No automatic exercise classifier or custom model training is implemented; users select the exercise from the catalog and MediaPipe's pre-trained `pose_landmarker_lite` performs landmark inference.

---

## 5. Data Processing & Analytics

* **Data Collected:** User profiles (goals, experience, height, weight, preferences), workout sessions (timestamps, duration, reps, sets, calories, form score, JSON breakdown), per-set records, and timestamped `FeedbackEvent` rows (category, message, joint name, measured angle).
* **Preprocessing & Filtering:** OpenCV resizing (`max_dim = 384`) and orientation correction on backend frames; client-side visibility gating (`>= 0.3`) and EMA angle smoothing (`AngleSmoother`).
* **Metrics Calculated (`analytics_service.py`):** Total workouts, total minutes, total reps, total calories, average form score, consecutive-day streak (`calculate_current_streak`), 7-day daily activity, 30-day monthly minutes, per-exercise performance, 10-session form trends, and 4 Personal Bests.
* **Storage & Dashboards:** Persisted in relational SQLite (`formx.db`) via 12 SQLAlchemy models and visualized on Home, Planner, Analytics, and Completion screens.

---

## 6. Application Architecture

* **Frontend-Backend Communication:** JSON over HTTP (`fetch` in `mobile/src/services/api.ts`) with JWT Bearer auth. `getApiBaseUrl()` automatically resolves `127.0.0.1:8000` on Web, the dev machine's LAN IP (`Constants.expoConfig.hostUri`) on physical phones in Expo Go, and `10.0.2.2:8000` on Android Emulator.
* **API Endpoints (`backend/app/api/api_router.py`):**
  * `/api/v1/auth`: `POST /register`, `POST /login`, `POST /guest`, `GET /me`
  * `/api/v1/users`: `GET/PUT /profile`, `GET/PUT /notifications`
  * `/api/v1/exercises`: `GET /`, `GET /{slug}`
  * `/api/v1/workouts`: `GET /plans`, `GET /plans/{slug}`, `GET /recommendations`, `POST /sessions`, `GET /sessions`, `GET /sessions/{session_id}`
  * `/api/v1/analytics`: `GET /overview`
  * `/api/v1/achievements`: `GET /`
  * `/api/v1/ai`: `POST /summary`
  * `/api/v1/pose`: `POST /detect`
  * Root: `GET /`, `GET /health`

---

## 7. Testing & Performance

* **Existing Test Files & Verified Results:**
  * **Backend (`backend/tests/test_api.py`):** **13 `pytest` tests passed** (health, root, guest auth, demo login, exercise catalog, exercise detail, workout plans, session recording + analytics + achievements, AI summary, profile CRUD, notifications CRUD, recommendations, plan detail).
  * **Mobile Engine (`mobile/tests/engine.test.ts`):** **13 TypeScript unit tests passed** (3-point angles, trunk angles, EMA smoother, Squat/Curl/Push-Up/Lunge/ShoulderPress/Plank state machines, duplicate-rep prevention, shallow-rep rejection, camera positioning, and `FormScoreCalculator`).
  * **TypeScript Compilation:** `npx tsc --noEmit` passes with **0 errors** on Expo SDK 58 / TypeScript 6.0.3.
* **Performance Optimizations:**
  * `FlatList` virtualization + `onViewableItemsChanged` viewability gating in `workouts.tsx` so only visible `ExerciseDemoPlayer` items animate (~15 fps).
  * `React.memo` on `LivePoseCamera` and `SkeletonOverlay` to isolate `<CameraView>` from 1-second timer and rep-counter re-renders.
  * Native camera uses `skipProcessing: true, quality: 0.15, shutterSound: false` at `420 ms` intervals with fast `384px` OpenCV rotation on the backend.
* **Known Limitations:**
  1. **Native Pose Latency vs Frame Processors:** Native Expo Go streams compressed frames to `POST /api/v1/pose/detect` (~2.3 fps) rather than running on-device C++/JSI frame processors (which require a custom `expo-dev-client` / `react-native-vision-camera` build).
  2. **Multi-Exercise Plan Auto-Advance:** Starting a `WorkoutPlan` runs its first exercise; sequential multi-exercise transitions inside `[slug].tsx` are not yet implemented.
  3. **Migrations:** Uses `Base.metadata.create_all` directly without Alembic migrations.

---

## 8. Resume-Ready Information (Strictly Evidence-Based)

### A. One-Line Project Description
> Full-stack AI workout form analyzer built with React Native (Expo SDK 58/TypeScript), FastAPI, and MediaPipe Pose Landmarker, featuring real-time joint-angle kinematics, 9 finite-state-machine rep counters across 45 exercises, and SQLite-backed biomechanical analytics.

### B. Three Strong ATS-Friendly Resume Bullet Points
1. **Engineered a real-time pose-estimation & biomechanical kinematics pipeline** integrating MediaPipe Pose Landmarker (browser WASM/GPU and Python `mediapipe==1.5.0` + OpenCV) with 2D vector dot-product joint angles, EMA temporal smoothing, and 9 finite state machines supporting 45 exercises across Dumbbell, Barbell, Machine, Bodyweight, and Treadmill categories.
2. **Designed and implemented a RESTful FastAPI & SQLAlchemy backend (18 endpoints, 12 relational models)** featuring JWT authentication, Bcrypt/PBKDF2 password hashing, OpenCV frame auto-orientation, automated achievement unlocking, and longitudinal analytics (streaks, 7-day cadence, personal bests), validated by 13 `pytest` integration tests.
3. **Built an explainable form-scoring and interactive coaching interface in React Native (Expo SDK 58)** combining multi-factor scoring (ROM 35%, Alignment 30%, Stability 20%, Cadence 15%), `FlatList`-virtualized 3D-shaded exercise demos, and a hybrid Gemini 1.5 Flash / deterministic post-workout summary service.

### C. Exact Technology Stack for the Resume
* **Languages:** TypeScript, Python 3.14, SQL
* **Mobile:** React Native (0.88), Expo (SDK 58), Expo Router, Expo Camera, React Native SVG, Reanimated 4
* **Computer Vision & AI:** MediaPipe Pose Landmarker (`@mediapipe/tasks-vision`, `mediapipe==1.5.0`), OpenCV (`opencv-python-headless`), 2D Vector Kinematics, EMA Filtering, Finite State Machines, Google Gemini 1.5 Flash REST API
* **Backend & Data:** FastAPI, Uvicorn, SQLAlchemy, Pydantic, SQLite, PyJWT, Bcrypt, HTTPX
* **Testing:** Pytest, FastAPI TestClient, TypeScript Compiler (`tsc`)

### D. Five Technical Achievements Supported by Code
1. **Cross-Platform MediaPipe Pose Pipeline:** Implemented browser-side GPU inference (`LivePoseCamera.web.tsx`) and low-latency native frame streaming with OpenCV upright rotation (`pose.py`).
2. **Occlusion-Resilient State Machines:** Eliminated mid-rep false resets via null-angle phase preservation and calibrated 2D projection thresholds across 9 movement-pattern FSMs.
3. **Explainable Form Scoring System:** Created a transparent 0–100 scoring rubric with per-deduction audit logs in `FormScoreCalculator.ts`.
4. **End-to-End Analytics & Streak Engine:** Built SQL-backed aggregation for streaks, rolling 7-day/30-day workout minutes, per-exercise performance, and personal bests in `analytics_service.py`.
5. **Mobile UI Performance Optimization:** Reduced list/animation overhead across 45 exercises using `FlatList` virtualization, viewability-gated animations, and `React.memo` isolation.

### E. Ten Likely Interview Questions with Accurate Answers
1. **How does FormX AI detect body landmarks on both Web and Mobile?**  
   *Answer:* On Web, `LivePoseCamera.web.tsx` runs `@mediapipe/tasks-vision` `PoseLandmarker` directly in the browser over `getUserMedia`. On native phones in Expo Go, `LivePoseCamera.tsx` captures silent low-res frames (`skipProcessing: true`) and sends them to FastAPI's `POST /api/v1/pose/detect`, where OpenCV rotates/resizes the image and Python `mediapipe` extracts 13 body landmarks.
2. **Why did you move frame rotation to the backend instead of using `skipProcessing: false` on Android?**  
   *Answer:* Setting `skipProcessing: false` forces Android CameraX to run full-resolution EXIF processing on every capture, lagging the camera preview. Sending `skipProcessing: true` raw frames and rotating them in OpenCV (`cv2.rotate`) on the backend takes milliseconds and keeps the phone preview smooth.
3. **How do you prevent false or dropped reps when a joint is momentarily occluded?**  
   *Answer:* When `calculateThreePointAngle` returns `null` (visibility < 0.3), the state machines return early while preserving their current `phase` instead of falling back to a default angle like `170°`.
4. **Why use finite state machines instead of an ML classifier for rep counting?**  
   *Answer:* FSMs with hysteresis thresholds are deterministic, require no labeled video dataset, run in O(1) time per frame, and prevent duplicate counts during static holds.
5. **How do you smooth noisy camera coordinates?**  
   *Answer:* `AngleSmoother` applies an Exponential Moving Average (`alpha = 0.4–0.5`), and `calculateThreePointAngle` clamps dot-product cosines to `[-1.0, 1.0]` to avoid `NaN`.
6. **How is the Form Score calculated?**  
   *Answer:* `FormScoreCalculator` uses an explainable weighted rubric: 35% Range of Motion, 30% Joint Alignment, 20% Stability, and 15% Cadence, deducting points from logged `FormFeedback` events and clamping to `[40, 100]`.
7. **How did you prevent lag in the 45-exercise Sample Videos tab?**  
   *Answer:* Replaced `ScrollView` with a virtualized `FlatList` (`removeClippedSubviews`), added `onViewableItemsChanged` viewability gating so only visible demos animate, and throttled SVG frame updates to ~15 fps.
8. **How is authentication & password security handled?**  
   *Answer:* FastAPI issues HS256 JWT tokens via `PyJWT`, and passwords are salted and hashed using `bcrypt` (with a `PBKDF2-HMAC-SHA256` fallback).
9. **What happens if `GEMINI_API_KEY` is not set?**  
   *Answer:* `ai_service.py` wraps the Gemini 1.5 Flash REST call in `try/except` and automatically falls back to `generate_deterministic_summary()` using the recorded session metrics.
10. **What would you improve next for production?**  
    *Answer:* Replace HTTP frame polling on native with an on-device C++/JSI VisionCamera frame processor in an EAS Android dev build, add sequential multi-exercise transitions for `WorkoutPlan` sessions, and add Alembic database migrations.

---

## 9. Final Verification

* **Confirmed Facts:**
  * FastAPI backend with 18 endpoints across 8 modules (`auth`, `users`, `exercises`, `workouts`, `analytics`, `achievements`, `ai`, `pose`), 12 SQLAlchemy models, 45 seeded exercises in `formx.db`, and 13 passing `pytest` tests.
  * Expo SDK 58 (`~58.1.4`) + React Native (`0.88.2`) + TypeScript (`~6.0.3`) mobile/web app with `npx tsc --noEmit` passing with 0 errors.
  * Real MediaPipe pose detection on both Web and Mobile, 9 exercise FSMs (13 passing unit tests), and 3D-shaded + MP4 demo player.
* **Partially Implemented Features:**
  * Multi-exercise sequential transitions inside `WorkoutPlan` sessions, onboarding backend sync, profile notification toggle backend sync, and mobile UI integration for `GET /workouts/recommendations`.
* **Claims That Should NOT Be Included on Your Resume:**
  * ❌ *"Trained or fine-tuned custom deep learning / computer vision models."* (Uses Google's pre-trained MediaPipe `pose_landmarker_lite` model + deterministic FSMs).
  * ❌ *"Achieved X% pose classification accuracy or mAP on a benchmark dataset."* (No formal ML accuracy benchmark was run).
  * ❌ *"Deployed to production on PostgreSQL / Google Play Store."* (Runs locally on SQLite and Expo LAN/Web).
