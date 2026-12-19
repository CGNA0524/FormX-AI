import sys
import os

# Add backend directory to sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal, engine, Base
import app.models
from app.models.exercise import Exercise
from app.models.workout import WorkoutPlan, WorkoutPlanExercise
from app.models.achievement import Achievement
from app.models.user import User, UserProfile, NotificationPreferences
from app.core.security import get_password_hash

def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Seed Exercises
        exercises_data = [
            {
                "slug": "squats",
                "name": "Bodyweight Squats",
                "thumbnail_url": "https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=600&q=80",
                "description": "Fundamental lower-body compound movement training quadriceps, hamstrings, glutes, and core stabilization.",
                "target_muscle_groups": ["Quadriceps", "Glutes", "Hamstrings", "Core"],
                "difficulty": "Beginner",
                "equipment": "Bodyweight",
                "instructions": [
                    "Stand tall with feet shoulder-width apart, toes turned slightly outward.",
                    "Engage your abdominal core and keep your chest lifted with a neutral spine.",
                    "Hinge at your hips and bend your knees to lower your body, as if sitting into a chair.",
                    "Descend until your thighs are at least parallel to the floor (hip crease below knees).",
                    "Drive through your heels to return to the tall standing position, squeezing glutes at the top."
                ],
                "starting_position": "Standing upright with hips and knees extended, arms relaxed or held in front of chest.",
                "movement_phases": [
                    "Standing (hip/knee angle ~170-180°)",
                    "Eccentric descent (hips traveling backward and down)",
                    "Bottom inflection (knee angle <= 95-100°)",
                    "Concentric ascent (driving back up to full extension)"
                ],
                "common_mistakes": [
                    {"mistake": "Knee cave (valgus collapse)", "correction": "Track your knees over your 2nd and 3rd toes."},
                    {"mistake": "Shallow depth", "correction": "Descend until thighs are parallel to the floor."},
                    {"mistake": "Excessive forward torso lean", "correction": "Keep chest elevated and eyes facing forward."}
                ],
                "relevant_landmarks": ["left_hip", "right_hip", "left_knee", "right_knee", "left_ankle", "right_ankle", "left_shoulder", "right_shoulder"],
                "camera_positioning": "Position your mobile phone at hip-height, 2 to 3 meters away, facing side-on or at a 45-degree angle for optimal depth tracking.",
                "angle_criteria": {
                    "standing_knee_min": 160.0,
                    "bottom_knee_max": 100.0,
                    "target_hip_angle_min": 80.0
                }
            },
            {
                "slug": "push-ups",
                "name": "Standard Push-Ups",
                "thumbnail_url": "https://images.unsplash.com/photo-1598971639058-fab3c3109a00?auto=format&fit=crop&w=600&q=80",
                "description": "Essential upper-body pushing exercise developing chest, anterior deltoids, triceps, and abdominal stability.",
                "target_muscle_groups": ["Chest", "Triceps", "Anterior Deltoids", "Core"],
                "difficulty": "Intermediate",
                "equipment": "Mat",
                "instructions": [
                    "Place your hands slightly wider than shoulder-width on the floor.",
                    "Form a straight plank line from head to heels with glutes and core braced.",
                    "Lower your chest towards the floor by bending elbows back at roughly 45 degrees.",
                    "Lower until chest is approximately 2 inches off the floor (elbows at 90 degrees or less).",
                    "Push firmly through your palms to return to full arm extension without locking elbows."
                ],
                "starting_position": "High plank position on palms and toes with straight torso alignment.",
                "movement_phases": [
                    "High plank (elbow angle ~160-180°)",
                    "Lowering descent (elbows flexing back)",
                    "Bottom depth (elbow angle <= 90°)",
                    "Ascent push (pressing back to plank lock)"
                ],
                "common_mistakes": [
                    {"mistake": "Sagging lower back", "correction": "Squeeze glutes and brace your abs to maintain plank alignment."},
                    {"mistake": "Flared elbows", "correction": "Keep elbows tucked at a 45-degree arrow shape rather than a T."},
                    {"mistake": "Incomplete lockout", "correction": "Extend arms completely at the top of each rep."}
                ],
                "relevant_landmarks": ["left_shoulder", "right_shoulder", "left_elbow", "right_elbow", "left_wrist", "right_wrist", "left_hip", "right_hip", "left_ankle", "right_ankle"],
                "camera_positioning": "Place phone on the floor or low stool, 2 to 2.5 meters away, side view showing complete head-to-toe line.",
                "angle_criteria": {
                    "lockout_elbow_min": 155.0,
                    "bottom_elbow_max": 90.0,
                    "body_alignment_min": 150.0
                }
            },
            {
                "slug": "bicep-curls",
                "name": "Bicep Curls",
                "thumbnail_url": "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=600&q=80",
                "description": "Isolated arm flexion movement strengthening biceps brachii, brachialis, and forearm flexors.",
                "target_muscle_groups": ["Biceps", "Forearms"],
                "difficulty": "Beginner",
                "equipment": "Dumbbell",
                "instructions": [
                    "Stand upright holding dumbbells at your sides with palms facing forward.",
                    "Keep elbows close to your torso and pinned in place.",
                    "Exhale and curl the weights upward by contracting your biceps.",
                    "Continue curling until the dumbbells reach shoulder level with biceps fully contracted.",
                    "Inhale and slowly lower the weights back to full arm extension."
                ],
                "starting_position": "Standing tall with arms hanging naturally and elbows extended.",
                "movement_phases": [
                    "Full extension (elbow angle >= 155°)",
                    "Curling flexion (forearm moving towards shoulder)",
                    "Peak contraction (elbow angle <= 50-60°)",
                    "Eccentric release (controlled lower to full extension)"
                ],
                "common_mistakes": [
                    {"mistake": "Swinging torso momentum", "correction": "Pin elbows to ribs and keep hips stationary."},
                    {"mistake": "Incomplete extension", "correction": "Lower weight all the way down before starting next rep."},
                    {"mistake": "Elbows drifting forward", "correction": "Keep elbow joint stationary under shoulders."}
                ],
                "relevant_landmarks": ["left_shoulder", "right_shoulder", "left_elbow", "right_elbow", "left_wrist", "right_wrist", "left_hip", "right_hip"],
                "camera_positioning": "Phone placed at chest height, 2 meters away, facing front or 3/4 angle showing arms clearly.",
                "angle_criteria": {
                    "extension_elbow_min": 150.0,
                    "curl_elbow_max": 55.0
                }
            },
            {
                "slug": "lunges",
                "name": "Walking / Forward Lunges",
                "thumbnail_url": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80",
                "description": "Unilateral lower-body exercise targeting quad strength, hamstring balance, glutes, and pelvic stability.",
                "target_muscle_groups": ["Quadriceps", "Glutes", "Hamstrings", "Calves", "Core"],
                "difficulty": "Intermediate",
                "equipment": "Bodyweight",
                "instructions": [
                    "Stand upright with feet hip-width apart and hands on hips or chest.",
                    "Step forward with one leg, keeping your torso upright.",
                    "Lower your hips until both knees are bent at approximately 90-degree angles.",
                    "Ensure the front knee stays aligned above the ankle, not extending past toes.",
                    "Push through front heel to step back to the starting standing posture."
                ],
                "starting_position": "Upright standing position with feet together.",
                "movement_phases": [
                    "Standing neutral (knees extended ~170°)",
                    "Step and descent (front knee bending to ~90°)",
                    "Deep lunge bottom (back knee hovering just off ground)",
                    "Concentric recovery (press back to standing)"
                ],
                "common_mistakes": [
                    {"mistake": "Front knee passing toes excessively", "correction": "Take a longer stride and drop hips straight down."},
                    {"mistake": "Torso leaning forward", "correction": "Maintain vertical spine and tight core."},
                    {"mistake": "Rear knee slamming ground", "correction": "Control descent with a steady tempo."}
                ],
                "relevant_landmarks": ["left_hip", "right_hip", "left_knee", "right_knee", "left_ankle", "right_ankle"],
                "camera_positioning": "Phone placed 2.5 meters away at knee/hip height, side profile view.",
                "angle_criteria": {
                    "standing_knee_min": 160.0,
                    "front_knee_lunge_max": 95.0
                }
            },
            {
                "slug": "shoulder-press",
                "name": "Overhead Shoulder Press",
                "thumbnail_url": "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=600&q=80",
                "description": "Vertical pressing movement targeting deltoids, upper pectorals, triceps, and scapular stabilizers.",
                "target_muscle_groups": ["Deltoids", "Triceps", "Upper Trapezius", "Core"],
                "difficulty": "Intermediate",
                "equipment": "Dumbbell",
                "instructions": [
                    "Stand with feet shoulder-width apart, holding weights at shoulder height with palms forward.",
                    "Brace core and glutes to avoid hyperextending your lumbar spine.",
                    "Press the weights overhead in a smooth arc until your arms are fully extended.",
                    "Pause briefly at the top without shrugging shoulders up to ears.",
                    "Lower the weights slowly back to shoulder collarbone height under control."
                ],
                "starting_position": "Weights racked at shoulder height, elbows bent at 80-90°.",
                "movement_phases": [
                    "Racked base (elbows at ~80-90°)",
                    "Overhead press ascent (arms pushing up vertically)",
                    "Lockout overhead (elbows extended >= 160°, wrists above shoulders)",
                    "Descent return (smoothly back to starting shoulder height)"
                ],
                "common_mistakes": [
                    {"mistake": "Excessive back arch", "correction": "Squeeze glutes and draw ribs down."},
                    {"mistake": "Partial lockout", "correction": "Extend arms fully above head without shrugging."},
                    {"mistake": "Uneven arm press", "correction": "Drive both arms upward symmetrically."}
                ],
                "relevant_landmarks": ["left_shoulder", "right_shoulder", "left_elbow", "right_elbow", "left_wrist", "right_wrist", "left_hip", "right_hip"],
                "camera_positioning": "Phone placed at chest level, 2 to 2.5 meters away, direct front view.",
                "angle_criteria": {
                    "press_rack_elbow_max": 90.0,
                    "press_lockout_elbow_min": 155.0
                }
            },
            {
                "slug": "plank",
                "name": "Core Isometric Plank",
                "thumbnail_url": "https://images.unsplash.com/photo-1566241142559-40e1dab266c6?auto=format&fit=crop&w=600&q=80",
                "description": "Premier isometric core endurance exercise measuring spinal stability and anti-extension strength.",
                "target_muscle_groups": ["Rectus Abdominis", "Transverse Abdominis", "Obliques", "Glutes", "Shoulders"],
                "difficulty": "Beginner",
                "equipment": "Mat",
                "instructions": [
                    "Place forearms on the floor with elbows directly beneath your shoulders.",
                    "Extend legs straight back with toes tucked, creating a straight bridge line.",
                    "Engage your abs by pulling your navel toward your spine, squeeze glutes firmly.",
                    "Maintain a neutral neck looking down at the mat between your thumbs.",
                    "Hold the rigid plank position for the target duration without hip sag or pike."
                ],
                "starting_position": "Prone forearm plank position with straight shoulder-hip-ankle line.",
                "movement_phases": [
                    "Setup line check (shoulder-hip-ankle angle between 160° and 180°)",
                    "Active isometric hold (timer actively running while aligned)",
                    "Completion (knees resting down on mat)"
                ],
                "common_mistakes": [
                    {"mistake": "Sagging hips (lumbar extension)", "correction": "Squeeze glutes and tuck pelvis slightly."},
                    {"mistake": "Piked hips (butt in the air)", "correction": "Lower hips until in line with shoulders and heels."},
                    {"mistake": "Craning neck up", "correction": "Keep neck neutral looking at hands."}
                ],
                "relevant_landmarks": ["left_shoulder", "right_shoulder", "left_hip", "right_hip", "left_knee", "right_knee", "left_ankle", "right_ankle"],
                "camera_positioning": "Phone placed on floor 2 to 2.5 meters away, full lateral side view.",
                "angle_criteria": {
                    "torso_line_min": 155.0,
                    "torso_line_max": 185.0
                }
            },
            {
                "slug": "chest-press-machine",
                "name": "Chest Press Machine",
                "thumbnail_url": "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=600&q=80",
                "description": "Guided seated machine press targeting pectorals, anterior deltoids, and triceps with controlled joint stability.",
                "target_muscle_groups": ["Chest", "Triceps", "Anterior Deltoids"],
                "difficulty": "Beginner",
                "equipment": "Machine",
                "instructions": [
                    "Adjust seat height so handles align with mid-chest level.",
                    "Press shoulder blades firmly against the backrest and plant feet flat.",
                    "Push handles forward smoothly until elbows reach near-full extension without locking.",
                    "Pause briefly at peak contraction, then return handles under control to chest level."
                ],
                "starting_position": "Seated upright with back flat on pad, handles gripped at mid-chest height.",
                "movement_phases": [
                    "Starting rack (elbow angle <= 90°)",
                    "Concentric press (driving handles forward)",
                    "Peak extension (elbow angle >= 155°)",
                    "Eccentric return (slowly back to chest)"
                ],
                "common_mistakes": [
                    {"mistake": "Shoulders rolling forward", "correction": "Keep scapulae retracted against the seat pad."},
                    {"mistake": "Slamming weight stack", "correction": "Control the eccentric return for 2 seconds."}
                ],
                "relevant_landmarks": ["left_shoulder", "right_shoulder", "left_elbow", "right_elbow", "left_wrist", "right_wrist"],
                "camera_positioning": "Place phone 2 meters away at a 45-degree side-front angle showing arms and torso.",
                "angle_criteria": {"lockout_elbow_min": 155.0, "bottom_elbow_max": 90.0}
            },
            {
                "slug": "lat-pulldown",
                "name": "Lat Pulldown Machine",
                "thumbnail_url": "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80",
                "description": "Vertical cable pulling machine isolating latissimus dorsi, rhomboids, and biceps for upper-back width.",
                "target_muscle_groups": ["Back", "Lats", "Biceps", "Rear Delts"],
                "difficulty": "Beginner",
                "equipment": "Machine",
                "instructions": [
                    "Lock thighs securely under the knee pads and grip the bar slightly wider than shoulder-width.",
                    "Lean back slightly (~10–15°) with chest lifted.",
                    "Pull elbows straight down toward your ribs until the bar reaches upper-chest height.",
                    "Control the bar back up to full overhead arm extension."
                ],
                "starting_position": "Seated under knee pad with arms extended overhead holding the wide bar.",
                "movement_phases": [
                    "Overhead stretch (elbow angle >= 150°)",
                    "Pulldown contraction (drawing elbows down)",
                    "Peak squeeze at collarbone (elbow <= 65°)",
                    "Controlled eccentric release"
                ],
                "common_mistakes": [
                    {"mistake": "Swinging torso backward for momentum", "correction": "Keep torso steady and pull with lats."},
                    {"mistake": "Pulling bar behind neck", "correction": "Always pull in front toward upper chest."}
                ],
                "relevant_landmarks": ["left_shoulder", "right_shoulder", "left_elbow", "right_elbow", "left_wrist", "right_wrist"],
                "camera_positioning": "Place phone 2 to 2.5 meters away facing front or 3/4 rear-side angle.",
                "angle_criteria": {"extension_elbow_min": 150.0, "curl_elbow_max": 65.0}
            },
            {
                "slug": "leg-press-machine",
                "name": "Leg Press Machine",
                "thumbnail_url": "https://images.unsplash.com/photo-1434608519344-49d77a699e1d?auto=format&fit=crop&w=600&q=80",
                "description": "45-degree sled machine exercise loading quadriceps, glutes, and hamstrings without spinal compression.",
                "target_muscle_groups": ["Quadriceps", "Glutes", "Hamstrings"],
                "difficulty": "Beginner",
                "equipment": "Machine",
                "instructions": [
                    "Sit with lower back and glutes flat against the pad; place feet shoulder-width on the sled.",
                    "Release safety catches and lower the sled until knees bend to ~90 degrees.",
                    "Press through heels and midfoot to extend legs without snapping knees into full lock.",
                    "Maintain even knee tracking over toes throughout every rep."
                ],
                "starting_position": "Seated in leg press sled with knees nearly extended and feet flat on platform.",
                "movement_phases": [
                    "Top extended (knee angle >= 155°)",
                    "Controlled sled descent",
                    "90-degree bottom inflection (knee <= 95°)",
                    "Concentric drive upward"
                ],
                "common_mistakes": [
                    {"mistake": "Lower back lifting off pad", "correction": "Stop descent before hips tuck under."},
                    {"mistake": "Hyperextending knees at top", "correction": "Keep a soft micro-bend at lockout."}
                ],
                "relevant_landmarks": ["left_hip", "right_hip", "left_knee", "right_knee", "left_ankle", "right_ankle"],
                "camera_positioning": "Place phone 2 meters away at side profile showing hip, knee, and ankle angles.",
                "angle_criteria": {"standing_knee_min": 155.0, "bottom_knee_max": 95.0}
            },
            {
                "slug": "cable-seated-row",
                "name": "Seated Cable Row",
                "thumbnail_url": "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=600&q=80",
                "description": "Horizontal cable pulling machine strengthening mid-back, rhomboids, traps, and posture.",
                "target_muscle_groups": ["Back", "Rhomboids", "Traps", "Biceps"],
                "difficulty": "Beginner",
                "equipment": "Machine",
                "instructions": [
                    "Sit upright with knees slightly bent on the footplate and grip the V-handle.",
                    "Keep spine neutral and chest proud.",
                    "Pull the handle smoothly toward your lower ribs while squeezing shoulder blades together.",
                    "Extend arms back forward under control without rounding your lower back."
                ],
                "starting_position": "Seated upright with arms extended forward holding the cable attachment.",
                "movement_phases": [
                    "Forward stretch (elbow >= 150°)",
                    "Row pull (elbows driving past torso)",
                    "Scapular squeeze (elbow <= 70°)",
                    "Controlled return"
                ],
                "common_mistakes": [
                    {"mistake": "Rounding lower back", "correction": "Maintain tall upright lumbar posture."},
                    {"mistake": "Shrugging shoulders up", "correction": "Keep shoulders depressed away from ears."}
                ],
                "relevant_landmarks": ["left_shoulder", "right_shoulder", "left_elbow", "right_elbow", "left_wrist", "right_wrist", "left_hip"],
                "camera_positioning": "Place phone 2 meters away at side profile.",
                "angle_criteria": {"extension_elbow_min": 150.0, "curl_elbow_max": 70.0}
            },
            {
                "slug": "barbell-squat",
                "name": "Barbell Back Squat",
                "thumbnail_url": "https://images.unsplash.com/photo-1517963879433-6ad2b056d712?auto=format&fit=crop&w=600&q=80",
                "description": "Classic compound barbell (rod) lift building lower-body strength, core bracing, and total-body power.",
                "target_muscle_groups": ["Quadriceps", "Glutes", "Hamstrings", "Core"],
                "difficulty": "Intermediate",
                "equipment": "Barbell (Rod)",
                "instructions": [
                    "Rest the barbell rod securely across your upper traps and grip evenly outside shoulders.",
                    "Take a deep diaphragmatic breath, brace your core, and step back with feet shoulder-width.",
                    "Descend by pushing hips back and bending knees until thighs reach parallel.",
                    "Drive forcefully through midfoot to return upright."
                ],
                "starting_position": "Standing tall with barbell rod across upper back, knees and hips extended.",
                "movement_phases": [
                    "Standing brace (knee >= 155°)",
                    "Eccentric descent",
                    "Parallel depth (knee <= 100°)",
                    "Concentric drive"
                ],
                "common_mistakes": [
                    {"mistake": "Chest collapsing forward", "correction": "Keep upper back tight and elbows tucked under bar."},
                    {"mistake": "Knees caving inward", "correction": "Push knees out in line with toes."}
                ],
                "relevant_landmarks": ["left_hip", "right_hip", "left_knee", "right_knee", "left_ankle", "right_ankle", "left_shoulder"],
                "camera_positioning": "Place phone 2.5 meters away at 45-degree side angle showing full rack depth.",
                "angle_criteria": {"standing_knee_min": 155.0, "bottom_knee_max": 100.0}
            },
            {
                "slug": "barbell-bench-press",
                "name": "Barbell Bench Press",
                "thumbnail_url": "https://images.unsplash.com/photo-1534368959876-26bf04f2c947?auto=format&fit=crop&w=600&q=80",
                "description": "Foundational barbell (rod) horizontal press developing pectorals, anterior delts, and triceps strength.",
                "target_muscle_groups": ["Chest", "Triceps", "Anterior Deltoids"],
                "difficulty": "Intermediate",
                "equipment": "Barbell (Rod)",
                "instructions": [
                    "Lie flat on bench with eyes under the barbell rod and feet planted firmly on floor.",
                    "Grip the rod slightly wider than shoulder-width and unrack over your chest.",
                    "Lower the rod smoothly to mid-chest with elbows tucked at ~45 degrees.",
                    "Press the rod straight back up to full arm extension."
                ],
                "starting_position": "Supine on bench with barbell held at full arm extension over chest.",
                "movement_phases": [
                    "Top lockout (elbow >= 155°)",
                    "Controlled bar descent",
                    "Mid-chest touch (elbow <= 90°)",
                    "Explosive press lockout"
                ],
                "common_mistakes": [
                    {"mistake": "Bouncing bar off chest", "correction": "Pause briefly at bottom with full control."},
                    {"mistake": "Elbows flared 90 degrees", "correction": "Tuck elbows slightly toward ribs."}
                ],
                "relevant_landmarks": ["left_shoulder", "right_shoulder", "left_elbow", "right_elbow", "left_wrist", "right_wrist"],
                "camera_positioning": "Place phone 2 meters away at side profile aligned with bench height.",
                "angle_criteria": {"lockout_elbow_min": 155.0, "bottom_elbow_max": 90.0}
            },
            {
                "slug": "barbell-deadlift",
                "name": "Barbell Deadlift",
                "thumbnail_url": "https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=600&q=80",
                "description": "Posterior-chain barbell (rod) hip hinge strengthening hamstrings, glutes, spinal erectors, and grip.",
                "target_muscle_groups": ["Hamstrings", "Glutes", "Lower Back", "Traps"],
                "difficulty": "Advanced",
                "equipment": "Barbell (Rod)",
                "instructions": [
                    "Stand with midfoot under the barbell rod, feet hip-width apart.",
                    "Hinge at hips and grip the rod just outside your knees with a flat neutral back.",
                    "Take slack out of the bar, brace core, and drive through your legs to stand tall.",
                    "Hinge hips back cleanly to lower the rod along your shins."
                ],
                "starting_position": "Hip-hinged setup over barbell rod with flat spine and arms straight.",
                "movement_phases": [
                    "Bottom hinge (hip angle <= 110°)",
                    "Concentric pull (bar close to shins)",
                    "Standing lockout (hip angle >= 165°)",
                    "Controlled hinge descent"
                ],
                "common_mistakes": [
                    {"mistake": "Rounding lumbar spine", "correction": "Engage lats and keep chest proud before lifting."},
                    {"mistake": "Bar drifting away from shins", "correction": "Keep bar in contact with legs throughout pull."}
                ],
                "relevant_landmarks": ["left_shoulder", "right_shoulder", "left_hip", "right_hip", "left_knee", "right_knee"],
                "camera_positioning": "Place phone 2.5 meters away in strict lateral side profile.",
                "angle_criteria": {"hinge_hip_max": 110.0, "lockout_hip_min": 165.0}
            },
            {
                "slug": "barbell-curl",
                "name": "Barbell Bicep Curl",
                "thumbnail_url": "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=600&q=80",
                "description": "Classic straight-rod standing curl maximizing bilateral bicep overload and forearm strength.",
                "target_muscle_groups": ["Biceps", "Forearms"],
                "difficulty": "Beginner",
                "equipment": "Barbell (Rod)",
                "instructions": [
                    "Stand tall gripping a straight barbell rod shoulder-width with palms facing up.",
                    "Pin elbows to your sides and brace your core.",
                    "Curl the rod upward in an arc until forearms reach vertical peak contraction.",
                    "Lower the rod slowly to full arm extension."
                ],
                "starting_position": "Standing upright with barbell rod held at thighs, arms fully extended.",
                "movement_phases": [
                    "Full extension (elbow >= 150°)",
                    "Concentric barbell curl",
                    "Peak bicep squeeze (elbow <= 60°)",
                    "Controlled eccentric lower"
                ],
                "common_mistakes": [
                    {"mistake": "Leaning back to swing rod", "correction": "Keep hips stationary and lighten load if needed."},
                    {"mistake": "Partial bottom extension", "correction": "Lower bar all the way down each rep."}
                ],
                "relevant_landmarks": ["left_shoulder", "right_shoulder", "left_elbow", "right_elbow", "left_wrist", "right_wrist", "left_hip"],
                "camera_positioning": "Place phone 2 meters away at chest height, front or 3/4 side angle.",
                "angle_criteria": {"extension_elbow_min": 150.0, "curl_elbow_max": 60.0}
            },
            {
                "slug": "treadmill-run",
                "name": "Treadmill Running & Cadence",
                "thumbnail_url": "https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=600&q=80",
                "description": "Cardiovascular treadmill running and brisk walking tracker analyzing stride cadence and upright posture.",
                "target_muscle_groups": ["Cardio", "Quadriceps", "Calves", "Hamstrings"],
                "difficulty": "Beginner",
                "equipment": "Treadmill",
                "instructions": [
                    "Start the treadmill belt at a comfortable walking pace before increasing to a jog or run.",
                    "Keep head level, shoulders relaxed, and torso tall with a slight forward ankle lean.",
                    "Swing arms naturally at 90 degrees without crossing the midline.",
                    "Land softly beneath your center of mass with quick, rhythmic strides."
                ],
                "starting_position": "Standing upright on treadmill belt facing forward with arms bent at 90°.",
                "movement_phases": [
                    "Stance & posture check (upright trunk)",
                    "Left leg stride drive",
                    "Right leg stride drive",
                    "Continuous cadence tracking"
                ],
                "common_mistakes": [
                    {"mistake": "Slouching forward or holding rails", "correction": "Release rails and keep chest upright."},
                    {"mistake": "Overstriding in front of hips", "correction": "Increase cadence with shorter, lighter steps."}
                ],
                "relevant_landmarks": ["left_shoulder", "left_hip", "left_knee", "right_knee", "left_ankle", "right_ankle"],
                "camera_positioning": "Place phone 2 meters away to the side of the treadmill showing full stride profile.",
                "angle_criteria": {"stride_knee_flex_max": 135.0, "trunk_lean_max": 25.0}
            }
        ]

        from extra_exercises import EXTRA_EXERCISES
        exercises_data.extend(EXTRA_EXERCISES)

        exercise_map = {}
        for ed in exercises_data:
            existing = db.query(Exercise).filter(Exercise.slug == ed["slug"]).first()
            if not existing:
                ex = Exercise(**ed)
                db.add(ex)
                db.commit()
                db.refresh(ex)
                exercise_map[ex.slug] = ex
            else:
                exercise_map[existing.slug] = existing

        # 2. Seed Structured Workout Plans
        plans_data = [
            {
                "slug": "beginner-full-body",
                "title": "Beginner Full Body",
                "subtitle": "Total Body Foundations",
                "description": "Comprehensive starter routine activating all major muscle groups with real-time form guidance.",
                "difficulty": "Beginner",
                "estimated_duration_mins": 20,
                "target_muscles": ["Full Body", "Core", "Quads", "Chest"],
                "tags": ["Full Body", "Beginner", "General Fitness"],
                "is_featured": True,
                "card_color": "#C9E8F4",  # Soft sky blue
                "exercises": [
                    {"slug": "squats", "order": 1, "sets": 3, "reps": 10, "rest": 45},
                    {"slug": "push-ups", "order": 2, "sets": 3, "reps": 8, "rest": 45},
                    {"slug": "plank", "order": 3, "sets": 3, "reps": 30, "rest": 30}
                ]
            },
            {
                "slug": "strength-starter",
                "title": "Strength Starter",
                "subtitle": "Foundational Muscle & Power",
                "description": "Focused progressive resistance routine focusing on core stability, pushing, and leg drive.",
                "difficulty": "Intermediate",
                "estimated_duration_mins": 25,
                "target_muscles": ["Upper Body", "Chest", "Shoulders", "Quads"],
                "tags": ["Strength", "Muscle Building"],
                "is_featured": True,
                "card_color": "#EAC5E6",  # Soft pink
                "exercises": [
                    {"slug": "squats", "order": 1, "sets": 4, "reps": 12, "rest": 60},
                    {"slug": "push-ups", "order": 2, "sets": 3, "reps": 10, "rest": 60},
                    {"slug": "shoulder-press", "order": 3, "sets": 3, "reps": 10, "rest": 45}
                ]
            },
            {
                "slug": "upper-body-power",
                "title": "Upper Body Focus",
                "subtitle": "Chest, Arms & Deltoids",
                "description": "Intense hypertrophy and joint alignment routine for arms, shoulders, and chest.",
                "difficulty": "Intermediate",
                "estimated_duration_mins": 20,
                "target_muscles": ["Chest", "Biceps", "Deltoids", "Triceps"],
                "tags": ["Upper Body", "Hypertrophy", "Strength"],
                "is_featured": False,
                "card_color": "#D4D0F5",  # Soft lavender
                "exercises": [
                    {"slug": "push-ups", "order": 1, "sets": 3, "reps": 10, "rest": 45},
                    {"slug": "bicep-curls", "order": 2, "sets": 3, "reps": 12, "rest": 45},
                    {"slug": "shoulder-press", "order": 3, "sets": 3, "reps": 10, "rest": 45}
                ]
            },
            {
                "slug": "lower-body-sculpt",
                "title": "Lower Body & Glutes",
                "subtitle": "Leg Drive & Balance",
                "description": "Targeted unilateral and bilateral lower-body volume training quads, hamstrings, and glute stability.",
                "difficulty": "Beginner",
                "estimated_duration_mins": 20,
                "target_muscles": ["Quads", "Glutes", "Hamstrings"],
                "tags": ["Lower Body", "Legs", "Balance"],
                "is_featured": False,
                "card_color": "#CBECC8",  # Mint green
                "exercises": [
                    {"slug": "squats", "order": 1, "sets": 3, "reps": 12, "rest": 45},
                    {"slug": "lunges", "order": 2, "sets": 3, "reps": 10, "rest": 45},
                    {"slug": "plank", "order": 3, "sets": 2, "reps": 30, "rest": 30}
                ]
            },
            {
                "slug": "quick-15-minute",
                "title": "Quick 15-Minute Workout",
                "subtitle": "High Efficiency Form Circuit",
                "description": "Time-crunched, high-density workout ensuring quality movement in minimum duration.",
                "difficulty": "Beginner",
                "estimated_duration_mins": 15,
                "target_muscles": ["Full Body", "Core", "Cardio"],
                "tags": ["Quick", "Full Body", "Weight Loss"],
                "is_featured": True,
                "card_color": "#F5DFD0",  # Soft peach
                "exercises": [
                    {"slug": "squats", "order": 1, "sets": 3, "reps": 12, "rest": 30},
                    {"slug": "push-ups", "order": 2, "sets": 2, "reps": 10, "rest": 30},
                    {"slug": "lunges", "order": 3, "sets": 2, "reps": 8, "rest": 30}
                ]
            },
            {
                "slug": "beginner-fitness-routine",
                "title": "Beginner Fitness Routine",
                "subtitle": "Movement Awareness & Habit",
                "description": "Gentle progressive movement circuit designed for building daily exercise consistency.",
                "difficulty": "Beginner",
                "estimated_duration_mins": 15,
                "target_muscles": ["Core", "Legs", "Arms"],
                "tags": ["Beginner", "Mobility", "General Fitness"],
                "is_featured": False,
                "card_color": "#BFDDEB",  # Primary soft blue
                "exercises": [
                    {"slug": "squats", "order": 1, "sets": 2, "reps": 10, "rest": 45},
                    {"slug": "bicep-curls", "order": 2, "sets": 2, "reps": 10, "rest": 45},
                    {"slug": "plank", "order": 3, "sets": 2, "reps": 20, "rest": 30}
                ]
            },
            {
                "slug": "gym-machine-full-body",
                "title": "Gym Machine Full Body",
                "subtitle": "Guided Resistance Circuit",
                "description": "Complete commercial gym machine routine covering chest, back, and legs with safe guided paths.",
                "difficulty": "Beginner",
                "estimated_duration_mins": 25,
                "target_muscles": ["Chest", "Back", "Quads", "Glutes"],
                "tags": ["Machine", "Full Body", "Strength"],
                "is_featured": True,
                "card_color": "#C9E8F4",
                "exercises": [
                    {"slug": "chest-press-machine", "order": 1, "sets": 3, "reps": 10, "rest": 45},
                    {"slug": "lat-pulldown", "order": 2, "sets": 3, "reps": 10, "rest": 45},
                    {"slug": "leg-press-machine", "order": 3, "sets": 3, "reps": 12, "rest": 60}
                ]
            },
            {
                "slug": "barbell-strength-cardio",
                "title": "Barbell Strength & Treadmill",
                "subtitle": "Rod Compound Lifts + Cardio",
                "description": "Heavy barbell rod fundamentals paired with treadmill cadence conditioning.",
                "difficulty": "Intermediate",
                "estimated_duration_mins": 30,
                "target_muscles": ["Full Body", "Hamstrings", "Chest", "Cardio"],
                "tags": ["Barbell (Rod)", "Strength", "Cardio"],
                "is_featured": True,
                "card_color": "#F5DFD0",
                "exercises": [
                    {"slug": "barbell-squat", "order": 1, "sets": 3, "reps": 8, "rest": 60},
                    {"slug": "barbell-bench-press", "order": 2, "sets": 3, "reps": 8, "rest": 60},
                    {"slug": "treadmill-run", "order": 3, "sets": 1, "reps": 20, "rest": 30}
                ]
            }
        ]

        for pd in plans_data:
            existing_plan = db.query(WorkoutPlan).filter(WorkoutPlan.slug == pd["slug"]).first()
            if not existing_plan:
                plan = WorkoutPlan(
                    slug=pd["slug"],
                    title=pd["title"],
                    subtitle=pd["subtitle"],
                    description=pd["description"],
                    difficulty=pd["difficulty"],
                    estimated_duration_mins=pd["estimated_duration_mins"],
                    target_muscles=pd["target_muscles"],
                    tags=pd["tags"],
                    is_featured=pd["is_featured"],
                    card_color=pd["card_color"]
                )
                db.add(plan)
                db.commit()
                db.refresh(plan)

                for ex_item in pd["exercises"]:
                    ex_obj = exercise_map.get(ex_item["slug"])
                    if ex_obj:
                        wpe = WorkoutPlanExercise(
                            plan_id=plan.id,
                            exercise_id=ex_obj.id,
                            order_index=ex_item["order"],
                            target_sets=ex_item["sets"],
                            target_reps=ex_item["reps"],
                            rest_seconds=ex_item["rest"]
                        )
                        db.add(wpe)
                db.commit()

        # 3. Seed Achievements
        achievements_data = [
            {
                "code": "first_workout",
                "title": "First Step",
                "description": "Completed your first AI-analyzed workout session.",
                "icon_name": "zap",
                "category": "milestone",
                "threshold": 1,
                "badge_color": "#C9E8F4"
            },
            {
                "code": "five_workouts",
                "title": "Building Habit",
                "description": "Completed 5 workout sessions with FormX AI.",
                "icon_name": "flame",
                "category": "milestone",
                "threshold": 5,
                "badge_color": "#CBECC8"
            },
            {
                "code": "ten_workouts",
                "title": "Dedicated Athlete",
                "description": "Completed 10 workout sessions.",
                "icon_name": "award",
                "category": "milestone",
                "threshold": 10,
                "badge_color": "#EAC5E6"
            },
            {
                "code": "reps_50",
                "title": "Half Century",
                "description": "Accumulated 50 computer-vision verified reps.",
                "icon_name": "target",
                "category": "reps",
                "threshold": 50,
                "badge_color": "#D4D0F5"
            },
            {
                "code": "reps_100",
                "title": "Century Club",
                "description": "Accumulated 100 computer-vision verified reps.",
                "icon_name": "check-circle",
                "category": "reps",
                "threshold": 100,
                "badge_color": "#F5DFD0"
            },
            {
                "code": "reps_500",
                "title": "Repetition Machine",
                "description": "Surpassed 500 total verified repetitions.",
                "icon_name": "star",
                "category": "reps",
                "threshold": 500,
                "badge_color": "#BFDDEB"
            },
            {
                "code": "form_master_90",
                "title": "Biomechanic Master",
                "description": "Achieved an exceptional form accuracy score of 90%+ in a workout.",
                "icon_name": "shield",
                "category": "form",
                "threshold": 90,
                "badge_color": "#CBECC8"
            }
        ]

        for ach in achievements_data:
            existing_ach = db.query(Achievement).filter(Achievement.code == ach["code"]).first()
            if not existing_ach:
                new_ach = Achievement(**ach)
                db.add(new_ach)
        db.commit()

        # 4. Seed Demo User (password read from env or generated if unset)
        demo_user = db.query(User).filter(User.email == "demo@formx.ai").first()
        if not demo_user:
            import secrets as _secrets
            demo_pw = os.getenv("DEMO_USER_PASSWORD") or _secrets.token_urlsafe(16)
            demo_user = User(
                email="demo@formx.ai",
                hashed_password=get_password_hash(demo_pw),
                full_name="Alex Rivera",
                is_guest=False,
                is_active=True
            )
            db.add(demo_user)
            db.commit()
            db.refresh(demo_user)

            demo_profile = UserProfile(
                user_id=demo_user.id,
                fitness_goal="Strength & Mobility",
                experience_level="Intermediate",
                workout_duration_pref=20,
                preferred_days=["Mon", "Wed", "Fri", "Sat"],
                height_cm=178.0,
                weight_kg=72.5
            )
            demo_notif = NotificationPreferences(user_id=demo_user.id)
            db.add(demo_profile)
            db.add(demo_notif)
            db.commit()

        print("Database seeded successfully with exercises, plans, achievements, and demo user!")
    finally:
        db.close()

if __name__ == "__main__":
    seed()
