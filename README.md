# FormX AI — Move Smarter. Train Better.

**FormX AI** is a real-time, AI-powered workout form analyzer and intelligent fitness assistant. Built with React Native (Expo, TypeScript, Expo Router) and a high-performance Python FastAPI backend, FormX AI delivers on-device computer vision pose estimation, real-time joint angle calculations, state-machine repetition counting, and explainable form score feedback.

---

## 📱 Product Architecture

```
FORM X AI/
├── backend/                  # Python FastAPI Backend
│   ├── app/
│   │   ├── api/              # REST Endpoints (Auth, Users, Exercises, Workouts, Analytics, AI)
│   │   ├── core/             # JWT Security, Password Hashing, Config
│   │   ├── database/         # SQLAlchemy engine, session maker, SQLite/Postgres
│   │   ├── models/           # Relational Models (User, Exercise, WorkoutPlan, Session, SetRecord, FeedbackEvent, Achievement)
│   │   ├── schemas/          # Pydantic validation schemas
│   │   ├── services/         # Auth, Biomechanics scoring, Analytics aggregation, AI coaching summary
│   │   └── main.py           # Application entrypoint & CORS middleware
│   ├── tests/                # Automated pytest API test suite
│   ├── requirements.txt      # Backend Python dependencies
│   └── seed_data.py          # Database seeder (exercises, plans, achievements, demo athlete)
├── mobile/                   # React Native Expo Mobile Application
│   ├── app/                  # Expo Router filesystem routing
│   │   ├── (auth)/           # Login & Registration screens
│   │   ├── (tabs)/           # Modern bottom navigation (Home, Workouts, Planner, Analytics, Profile)
│   │   ├── workout/[slug].tsx# Live camera workout HUD, pose overlay, rep counter, form feedback
│   │   ├── completion.tsx    # Workout completion screen, celebratory metrics & AI summary
│   │   ├── onboarding.tsx    # 3-step fitness goal & routine onboarding flow
│   │   └── index.tsx         # Animated splash screen & state redirect
│   ├── src/
│   │   ├── components/       # PastelCard, StatCard, RepCounterDisplay, SkeletonOverlay, FeedbackBanner, Button, ProgressBar
│   │   ├── constants/        # Theme tokens, soft pastel colors (#C9E8F4, #EAC5E6, #CBECC8, #D4D0F5, #F5DFD0, #BFDDEB)
│   │   ├── engine/           # Computer vision vector mathematics, 3-point angle calculation, temporal smoothing
│   │   │   ├── angles.ts     # Vector dot product angle engine & EMA smoother
│   │   │   ├── positioning.ts# Camera positioning assistant & boundary clipping detection
│   │   │   ├── FormScoreCalculator.ts # 0-100 explainable form score breakdown (ROM, Alignment, Stability, Cadence)
│   │   │   ├── PoseDetectionService.ts# Skeleton landmark mapper & test landmark sequence generator
│   │   │   └── stateMachines/# Exercise state machines (Squats, Push-ups, Bicep curls, Lunges, Shoulder press, Plank)
│   │   ├── services/         # API client & local AsyncStorage state manager
│   │   └── types/            # TypeScript domain interfaces
│   └── tests/                # Automated TypeScript CV & state machine test suite
└── README.md
```

---

## 🎨 UI Design System & Soft Pastel Palette

FormX AI adheres to a soft pastel design identity featuring rounded cards, spacious layouts, and minimal iconography:

| Token | Hex Code | Purpose |
|---|---|---|
| **Soft Background** | `#F4F6F7` | Primary screen canvas |
| **Soft Sky Blue** | `#C9E8F4` | Featured cards & active pills |
| **Primary Blue** | `#BFDDEB` | Main action buttons & skeleton bone lines |
| **Soft Pink** | `#EAC5E6` | Strength plans & corrective warnings |
| **Mint Green** | `#CBECC8` | Positive form feedback & milestones |
| **Lavender** | `#D4D0F5` | Hypertrophy cards & tracking tags |
| **Soft Peach** | `#F5DFD0` | High-tempo cards & positioning alerts |
| **Primary Text** | `#25282C` | High-contrast readable typography |
| **Secondary Text**| `#707780` | Subtitles, labels, and metadata |

---

## 🏋️ Supported Exercises & State Machines

FormX AI incorporates independent movement state machines with hysteresis and temporal smoothing:

1. **Bodyweight Squats**:
   - Primary Tracked Joints: Hip crease (`left_hip`, `right_hip`), Knees (`left_knee`, `right_knee`), Ankles (`left_ankle`, `right_ankle`).
   - Movement Phases: `START` (standing $\ge 155^\circ$) $\rightarrow$ `ECCENTRIC` (descent) $\rightarrow$ `INFLECTION` (parallel thighs $\le 108^\circ$) $\rightarrow$ `CONCENTRIC` (ascent) $\rightarrow$ `COMPLETE`.
   - Real-time Cues: *"Squat deeper for full repetition"*, *"Keep chest lifted and upright"*, *"Great depth and form!"*.

2. **Standard Push-Ups**:
   - Primary Tracked Joints: Elbows (`shoulder-elbow-wrist`), Spinal alignment (`shoulder-hip-ankle`).
   - Movement Phases: `START` (high plank $\ge 155^\circ$) $\rightarrow$ `ECCENTRIC` (lowering) $\rightarrow$ `INFLECTION` (elbow angle $\le 90^\circ$) $\rightarrow$ `CONCENTRIC` $\rightarrow$ `COMPLETE`.
   - Real-time Cues: *"Lower chest closer to the floor"*, *"Maintain rigid body plank; avoid hip sag"*, *"Strong push-up and lockout!"*.

3. **Bicep Curls**:
   - Primary Tracked Joints: Elbow flexion angle (`shoulder-elbow-wrist`).
   - Movement Phases: `START` (full extension $\ge 150^\circ$) $\rightarrow$ `CONCENTRIC` (curling) $\rightarrow$ `INFLECTION` (peak contraction $\le 60^\circ$) $\rightarrow$ `ECCENTRIC` $\rightarrow$ `COMPLETE`.
   - Real-time Cues: *"Curl all the way up to shoulder level"*, *"Complete full squeeze at top of curl"*, *"Lower weight slowly"*.

4. **Walking / Forward Lunges**:
   - Primary Tracked Joints: Front knee flexion angle, trunk vertical angle.
   - Movement Phases: `START` (standing $\ge 155^\circ$) $\rightarrow$ `ECCENTRIC` $\rightarrow$ `INFLECTION` (front knee $\le 95^\circ$) $\rightarrow$ `CONCENTRIC` $\rightarrow$ `COMPLETE`.
   - Real-time Cues: *"Lower your hips deeper into the lunge"*, *"Keep your upper torso upright"*, *"Great depth and balance!"*.

5. **Overhead Shoulder Press**:
   - Primary Tracked Joints: Bilateral elbow angle & arm elevation.
   - Movement Phases: `START` (racked at shoulders $\le 95^\circ$) $\rightarrow$ `CONCENTRIC` (overhead press) $\rightarrow$ `INFLECTION` (lockout $\ge 155^\circ$) $\rightarrow$ `ECCENTRIC` $\rightarrow$ `COMPLETE`.
   - Real-time Cues: *"Press weights fully overhead without stopping early"*, *"Clean overhead press & lockout!"*.

6. **Core Isometric Plank**:
   - Primary Tracked Joints: Shoulder-hip-ankle linear posture angle ($155^\circ - 185^\circ$).
   - Tracks active isometric duration in seconds while body is aligned, alerting on hip sag or pike.

---

## 🚀 Getting Started & Local Setup

### 1. Prerequisites
- **Node.js**: v18+ (tested on Node v24)
- **Python**: v3.10+ (tested on Python 3.14)
- **Git**

### 2. Backend Setup
```bash
# Navigate to project root
cd "FORM X AI"

# Activate the virtual environment
.\backend_venv\Scripts\activate   # Windows
# or: source backend_venv/bin/activate  # macOS/Linux

# Install dependencies
pip install -r backend/requirements.txt

# Seed initial database (exercises, plans, achievements, demo athlete)
python backend/seed_data.py

# Start FastAPI development server
uvicorn app.main:app --app-dir backend --reload --port 8000
```
API Documentation will be available at: `http://127.0.0.1:8000/docs`

### 3. Mobile Setup
```bash
# Navigate to mobile directory
cd mobile

# Start Expo development server
npm start
# or: npx expo start
```
- Press `w` to open web preview.
- Scan the QR code with the Expo Go app or an Android development build.

---

## 🧪 Automated Test Execution

### 1. Backend API & Database Test Suite (pytest)
```bash
.\backend_venv\Scripts\python.exe -m pytest backend/tests/test_api.py -v
```
**Tests Executed (9 Passed):**
- `test_health_check`: Health endpoint verification.
- `test_root_endpoint`: Root info and version verification.
- `test_guest_auth`: Anonymous guest session creation.
- `test_login_demo_user`: Authenticated JWT bearer token verification.
- `test_list_exercises`: Full exercise catalog listing.
- `test_get_exercise_detail`: Landmark, instruction, and criteria retrieval.
- `test_list_workout_plans`: Structured multi-exercise routines.
- `test_record_workout_session_and_analytics`: End-to-end workout logging, set records, feedback events, analytics recalculation, and dynamic achievement unlocking.
- `test_ai_summary_generation`: Biomechanical coaching critique and summary.

### 2. Computer Vision & State Machine Test Suite
```bash
cd mobile
node dist-tests/tests/engine.test.js
```
**Tests Executed (All Passed):**
- 3-point Euclidean vector dot-product angle calculations (90°, 180°, boundary limits).
- Confidence threshold & missing landmark rejection.
- Exponential Moving Average (EMA) temporal smoother verification.
- Squat state machine movement cycle completion with simulated landmark trajectories.
- Duplicate repetition prevention (holding position without false increments).
- Incomplete/shallow movement cycle rejection.
- Bicep curl state machine validation.
- Push-up state machine validation.
- Camera positioning assistant distance and clipping heuristics.
- Explainable Form Score Calculator (ROM, Alignment, Stability, Cadence).

---

## 🔒 Privacy & On-Device Security

FormX AI was architected with user privacy as a first-class requirement:
- **Zero Video Uploads**: Video stream processing and pose landmark estimation occur on-device.
- **No Video Storage**: Raw camera frames are analyzed in transient frame memory and immediately discarded.
- **Hashed Credentials**: Password hashing via Bcrypt / PBKDF2 with salt.
- **Scoped JWT Tokens**: Bearer authentication for secure profile and workout session sync.

---

## 📱 Android Development Build Instructions

To build a native Android APK or run on an Android device:
```bash
cd mobile

# 1. Prebuild native Android project files
npx expo prebuild --platform android

# 2. Run Android development build
npx expo run:android
```
For production release APK:
```bash
npx eas-cli build --platform android --profile preview
```
