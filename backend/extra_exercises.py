def _ex(
    slug, name, thumb, desc, muscles, diff, equip,
    instructions, start_pos, phases, mistakes, landmarks, cam_pos, criteria
):
    return {
        "slug": slug,
        "name": name,
        "thumbnail_url": thumb,
        "description": desc,
        "target_muscle_groups": muscles,
        "difficulty": diff,
        "equipment": equip,
        "instructions": instructions,
        "starting_position": start_pos,
        "movement_phases": phases,
        "common_mistakes": [{"mistake": m, "correction": c} for m, c in mistakes],
        "relevant_landmarks": landmarks,
        "camera_positioning": cam_pos,
        "angle_criteria": criteria,
    }

THUMB_DB = "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=600&q=80"
THUMB_BB = "https://images.unsplash.com/photo-1534368959876-26bf04f2c947?auto=format&fit=crop&w=600&q=80"
THUMB_MC = "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=600&q=80"
THUMB_BW = "https://images.unsplash.com/photo-1598971639058-fab3c3109a00?auto=format&fit=crop&w=600&q=80"
THUMB_LEG = "https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=600&q=80"

UPPER_LM = ["left_shoulder", "right_shoulder", "left_elbow", "right_elbow", "left_wrist", "right_wrist"]
LOWER_LM = ["left_hip", "right_hip", "left_knee", "right_knee", "left_ankle", "right_ankle"]
FULL_LM = UPPER_LM + ["left_hip", "right_hip"]

EXTRA_EXERCISES = [
    # --- DUMBBELL EXERCISES (13) ---
    _ex(
        "dumbbell-bench-press", "Dumbbell Bench Press", THUMB_DB,
        "Unilateral-balanced flat chest press building pectoral thickness, triceps, and shoulder stability.",
        ["Chest", "Triceps", "Anterior Deltoids"], "Beginner", "Dumbbell",
        ["Lie flat on a bench holding dumbbells over chest with palms forward.",
         "Lower dumbbells slowly to chest sides with elbows at 45°.",
         "Press dumbbells upward in a slight arc until arms extend without locking."],
        "Supine on bench with dumbbells held above mid-chest.",
        ["Lockout (>=155°)", "Controlled descent", "Bottom chest stretch (<=90°)", "Concentric press"],
        [("Flared elbows", "Tuck elbows 45° toward torso."), ("Bouncing at bottom", "Pause smoothly for 1 second.")],
        UPPER_LM, "Place camera 2m away at 45-degree side angle.", {"lockout_elbow_min": 155.0, "bottom_elbow_max": 90.0}
    ),
    _ex(
        "incline-dumbbell-press", "Incline Dumbbell Press", THUMB_DB,
        "Upper-chest focused press performed on a 30–45° incline bench targeting clavicular pectorals and front delts.",
        ["Upper Chest", "Anterior Deltoids", "Triceps"], "Intermediate", "Dumbbell",
        ["Set bench to 30–45° incline and plant feet firmly.",
         "Lower dumbbells to upper chest with elbows tucked slightly.",
         "Drive weights upward cleanly over upper chest."],
        "Seated on 30° incline bench with dumbbells racked at upper chest.",
        ["Bottom rack (<=90°)", "Pressing ascent", "Top lockout (>=155°)", "Eccentric lower"],
        [("Bench angle too steep", "Keep incline at 30–45° to avoid over-recruiting shoulders.")],
        UPPER_LM, "Place camera 2m away at side-front angle.", {"lockout_elbow_min": 155.0, "bottom_elbow_max": 90.0}
    ),
    _ex(
        "dumbbell-chest-fly", "Dumbbell Chest Fly", THUMB_DB,
        "Isolation chest movement stretching and contracting pectoral fibers across a wide horizontal arc.",
        ["Chest", "Anterior Deltoids"], "Beginner", "Dumbbell",
        ["Lie flat holding dumbbells above chest with palms facing inward and soft elbow bend.",
         "Open arms wide in a hugging arc until you feel a chest stretch.",
         "Squeeze pectorals to bring dumbbells back together over chest."],
        "Supine on bench with arms extended above chest, slight 15° elbow bend.",
        ["Top center", "Wide eccentric stretch", "Peak pectoral contraction"],
        [("Bending elbows into a press", "Maintain a fixed soft elbow angle throughout.")],
        UPPER_LM + ["left_hip", "right_hip"], "Place camera 2m away from head or side view.", {"raise_peak_min": 78.0}
    ),
    _ex(
        "one-arm-dumbbell-row", "One-Arm Dumbbell Row", THUMB_DB,
        "Unilateral back exercise targeting latissimus dorsi, rhomboids, and rear delts with anti-rotation core stability.",
        ["Back", "Lats", "Rhomboids", "Biceps"], "Beginner", "Dumbbell",
        ["Brace one hand and knee on a bench, keeping back flat and parallel to floor.",
         "Pull dumbbell upward toward your hip pocket by driving elbow back.",
         "Lower weight slowly to full arm extension without rotating torso."],
        "Bench-supported tripod stance with working arm hanging straight down.",
        ["Full arm hang (>=150°)", "Elbow drive toward hip", "Top lat squeeze (<=65°)", "Controlled lower"],
        [("Twisting torso to lift", "Keep shoulders square to the floor.")],
        UPPER_LM + ["left_hip"], "Place camera 2m away facing working side profile.", {"extension_elbow_min": 150.0, "curl_elbow_max": 65.0}
    ),
    _ex(
        "dumbbell-lateral-raise", "Dumbbell Lateral Raise", THUMB_DB,
        "Primary side-delt isolation lift building shoulder width and medial deltoid definition.",
        ["Lateral Deltoids", "Shoulders", "Upper Traps"], "Beginner", "Dumbbell",
        ["Stand tall holding dumbbells at your sides with a slight elbow bend.",
         "Raise arms out to the sides until elbows reach shoulder height (90°).",
         "Pause briefly at the top, then lower slowly without swinging."],
        "Standing upright with dumbbells resting at sides.",
        ["Arms at sides (<=30°)", "Abduction raise", "Shoulder-level peak (~85-90°)", "Slow lower"],
        [("Shrugging traps up", "Keep shoulders depressed and lead with elbows."), ("Swinging hips", "Brace core.")],
        FULL_LM, "Place camera 2m away facing direct front view.", {"raise_peak_min": 78.0}
    ),
    _ex(
        "dumbbell-front-raise", "Dumbbell Front Raise", THUMB_DB,
        "Anterior deltoid isolation movement lifting dumbbells straight forward to eye/shoulder level.",
        ["Anterior Deltoids", "Shoulders", "Upper Chest"], "Beginner", "Dumbbell",
        ["Stand upright holding dumbbells in front of thighs, palms facing body.",
         "Lift weights forward with nearly straight arms to shoulder height.",
         "Lower weights under control back to thighs."],
        "Standing tall with dumbbells held in front of thighs.",
        ["Start rest (<=30°)", "Forward flexion raise", "Shoulder height (~85°)", "Controlled lower"],
        [("Leaning backward", "Brace abs and glutes to prevent lumbar arch.")],
        FULL_LM, "Place camera 2m away at 45-degree side-front angle.", {"raise_peak_min": 78.0}
    ),
    _ex(
        "arnold-press", "Arnold Dumbbell Press", THUMB_DB,
        "Rotational overhead dumbbell press hitting all three heads of the deltoid through a full range of motion.",
        ["Deltoids", "Triceps", "Upper Chest"], "Intermediate", "Dumbbell",
        ["Start with dumbbells in front of shoulders, palms facing you.",
         "Rotate palms outward as you press the weights overhead.",
         "Lock out overhead, then reverse the rotation smoothly on the way down."],
        "Seated or standing with dumbbells racked in front of chest, palms inward.",
        ["Racked front (<=90°)", "Rotating press", "Overhead lockout (>=155°)", "Reverse descent"],
        [("Arching lower back", "Brace core and keep ribs down.")],
        UPPER_LM + ["left_hip"], "Place camera 2m away facing front view.", {"press_lockout_elbow_min": 155.0}
    ),
    _ex(
        "hammer-curl", "Dumbbell Hammer Curl", THUMB_DB,
        "Neutral-grip curl targeting brachialis, biceps brachii, and forearm brachioradialis.",
        ["Biceps", "Brachialis", "Forearms"], "Beginner", "Dumbbell",
        ["Stand tall holding dumbbells at sides with palms facing each other (neutral grip).",
         "Keep elbows pinned to ribs and curl weights up toward shoulders.",
         "Lower slowly back to full extension."],
        "Standing tall with neutral-grip dumbbells at sides.",
        ["Full extension (>=150°)", "Neutral curl", "Peak squeeze (<=60°)", "Controlled lower"],
        [("Elbows drifting forward", "Keep upper arms stationary.")],
        UPPER_LM + ["left_hip"], "Place camera 2m away at front or 3/4 view.", {"extension_elbow_min": 150.0, "curl_elbow_max": 60.0}
    ),
    _ex(
        "concentration-curl", "Dumbbell Concentration Curl", THUMB_DB,
        "Strict seated single-arm curl bracing the elbow against the inner thigh to eliminate momentum.",
        ["Biceps", "Brachialis"], "Beginner", "Dumbbell",
        ["Sit on a bench with legs wide and brace your elbow against your inner thigh.",
         "Curl the dumbbell slowly toward your shoulder while squeezing the bicep.",
         "Lower until your arm is fully extended."],
        "Seated with working arm fully extended and elbow braced on inner thigh.",
        ["Full extension (>=150°)", "Strict curl", "Peak contraction (<=55°)", "Slow release"],
        [("Lifting elbow off thigh", "Keep elbow anchored firmly.")],
        UPPER_LM, "Place camera 2m away facing front.", {"extension_elbow_min": 150.0, "curl_elbow_max": 55.0}
    ),
    _ex(
        "dumbbell-tricep-extension", "Dumbbell Overhead Tricep Extension", THUMB_DB,
        "Long-head tricep isolation movement stretching and extending the elbows overhead.",
        ["Triceps", "Core"], "Beginner", "Dumbbell",
        ["Hold one dumbbell overhead with both hands and elbows pointing forward.",
         "Lower the weight behind your head by bending elbows to ~90°.",
         "Extend elbows straight back up to full lockout."],
        "Standing or seated with dumbbell held overhead, arms extended.",
        ["Overhead lockout (>=155°)", "Eccentric stretch behind head", "Bottom flexion (<=90°)", "Tricep lockout"],
        [("Flaring elbows wide", "Keep upper arms close to ears.")],
        UPPER_LM, "Place camera 2m away at 45-degree side angle.", {"lockout_elbow_min": 155.0, "bottom_elbow_max": 90.0}
    ),
    _ex(
        "dumbbell-goblet-squat", "Dumbbell Goblet Squat", THUMB_LEG,
        "Front-loaded squat holding a dumbbell at chest height, encouraging upright torso posture and deep hip mobility.",
        ["Quadriceps", "Glutes", "Core"], "Beginner", "Dumbbell",
        ["Hold one dumbbell vertically against your chest with both hands.",
         "Squat down between your knees until elbows brush inner thighs.",
         "Drive through heels to stand tall."],
        "Standing shoulder-width holding dumbbell at chest.",
        ["Standing (>=155°)", "Deep descent", "Bottom squat (<=100°)", "Standing drive"],
        [("Dumbbell pulling chest forward", "Keep elbows tucked under the weight.")],
        LOWER_LM + ["left_shoulder"], "Place camera 2.5m away at 45-degree angle.", {"standing_knee_min": 155.0, "bottom_knee_max": 100.0}
    ),
    _ex(
        "dumbbell-romanian-deadlift", "Dumbbell Romanian Deadlift", THUMB_LEG,
        "Hamstring and glute hip-hinge movement keeping dumbbells close to thighs with a flat spine.",
        ["Hamstrings", "Glutes", "Lower Back"], "Intermediate", "Dumbbell",
        ["Stand holding dumbbells in front of thighs with a soft knee bend.",
         "Push hips straight back while sliding dumbbells down along shins.",
         "Stop at mid-shin hamstring stretch, then drive hips forward to stand tall."],
        "Standing tall holding dumbbells at thighs.",
        ["Standing lockout (>=160°)", "Hip hinge descent", "Mid-shin stretch (<=110°)", "Glute lockout"],
        [("Rounding lower back", "Keep chest proud and shoulders pulled back.")],
        ["left_shoulder", "left_hip", "left_knee", "right_shoulder", "right_hip", "right_knee"],
        "Place camera 2.5m away in side profile.", {"hinge_hip_max": 110.0, "lockout_hip_min": 160.0}
    ),
    _ex(
        "dumbbell-calf-raise", "Standing Dumbbell Calf Raise", THUMB_LEG,
        "Standing ankle plantarflexion exercise building gastrocnemius and soleus calf strength.",
        ["Calves", "Ankles"], "Beginner", "Dumbbell",
        ["Hold dumbbells at sides with balls of feet on a step or flat floor.",
         "Rise onto your toes as high as possible, squeezing calves at top.",
         "Lower heels slowly for a full stretch."],
        "Standing upright with dumbbells at sides.",
        ["Heel stretch", "Calf raise peak", "Controlled descent"],
        [("Bouncing fast reps", "Pause 1 second at top and bottom.")],
        LOWER_LM, "Place camera 2m away at side profile.", {"standing_knee_min": 160.0}
    ),

    # --- ADDITIONAL BARBELL (ROD) EXERCISES (6) ---
    _ex(
        "incline-barbell-press", "Incline Barbell Bench Press", THUMB_BB,
        "Barbell (rod) press on a 30–45° incline bench targeting upper pectorals and anterior deltoids.",
        ["Upper Chest", "Anterior Deltoids", "Triceps"], "Intermediate", "Barbell (Rod)",
        ["Lie on incline bench gripping barbell rod slightly wider than shoulders.",
         "Lower rod cleanly to upper collarbone/chest.",
         "Press rod back up to lockout."],
        "Supine on incline bench holding barbell over upper chest.",
        ["Top lockout (>=155°)", "Bar descent", "Upper-chest touch (<=90°)", "Press lockout"],
        [("Flaring elbows 90°", "Keep elbows tucked at ~45°.")],
        UPPER_LM, "Place camera 2m away at side profile.", {"lockout_elbow_min": 155.0, "bottom_elbow_max": 90.0}
    ),
    _ex(
        "barbell-bent-over-row", "Barbell Bent-Over Row", THUMB_BB,
        "Compound barbell (rod) horizontal pull thickening lats, rhomboids, traps, and spinal erectors.",
        ["Back", "Lats", "Rhomboids", "Biceps"], "Intermediate", "Barbell (Rod)",
        ["Hinge forward ~45° with flat back, gripping barbell rod outside knees.",
         "Pull the rod into your lower ribcage/navel by squeezing shoulder blades.",
         "Lower rod smoothly to full arm extension."],
        "Hip-hinged at 45° holding barbell rod with straight arms.",
        ["Extended hang (>=150°)", "Row pull", "Ribcage touch (<=70°)", "Controlled lower"],
        [("Jerking torso upright", "Maintain a fixed 45° torso angle.")],
        FULL_LM, "Place camera 2.5m away in side profile.", {"extension_elbow_min": 150.0, "curl_elbow_max": 70.0}
    ),
    _ex(
        "barbell-overhead-press", "Barbell Military Overhead Press", THUMB_BB,
        "Strict standing barbell (rod) vertical press building shoulder, trap, and core strength.",
        ["Deltoids", "Triceps", "Upper Traps", "Core"], "Intermediate", "Barbell (Rod)",
        ["Rack barbell rod across front delts with forearms vertical.",
         "Brace glutes and abs, then press the rod straight overhead.",
         "Push head slightly forward at lockout, then lower back to collarbone."],
        "Standing tall with barbell rod racked at collarbone.",
        ["Racked base (<=90°)", "Vertical press", "Overhead lockout (>=155°)", "Controlled lower"],
        [("Excessive lumbar arch", "Squeeze glutes and brace abs.")],
        UPPER_LM + ["left_hip"], "Place camera 2.5m away at 45-degree front-side angle.", {"press_lockout_elbow_min": 155.0}
    ),
    _ex(
        "barbell-skull-crusher", "Barbell / EZ-Bar Skull Crushers", THUMB_BB,
        "Lying barbell/EZ-rod triceps extension isolating all three heads of the triceps.",
        ["Triceps", "Forearms"], "Intermediate", "Barbell (Rod)",
        ["Lie on flat bench holding EZ-bar or straight rod above chest.",
         "Keep upper arms still and bend elbows to lower rod toward forehead.",
         "Extend elbows smoothly back to lockout."],
        "Supine on bench with barbell held vertically over shoulders.",
        ["Top lockout (>=155°)", "Controlled elbow flexion", "Forehead hover (<=90°)", "Tricep lockout"],
        [("Upper arms swinging", "Keep elbows locked over shoulders.")],
        UPPER_LM, "Place camera 2m away at side profile.", {"lockout_elbow_min": 155.0, "bottom_elbow_max": 90.0}
    ),
    _ex(
        "barbell-hip-thrust", "Barbell Hip Thrust", THUMB_BB,
        "Heavy glute and hamstring bridge lifting a barbell rod across the hip crease.",
        ["Glutes", "Hamstrings", "Core"], "Intermediate", "Barbell (Rod)",
        ["Rest upper back on bench edge with padded barbell rod across hips.",
         "Drive through heels to lift hips until torso is parallel to floor.",
         "Squeeze glutes at top, then lower hips under control."],
        "Upper back on bench, knees bent 90°, barbell resting on hips.",
        ["Bottom hip dip", "Hip extension drive", "Top glute lockout (>=165°)", "Controlled lower"],
        [("Hyperextending lower back", "Keep chin tucked and ribs down.")],
        ["left_shoulder", "left_hip", "left_knee", "right_shoulder", "right_hip", "right_knee"],
        "Place camera 2.5m away in side profile.", {"lockout_hip_min": 165.0}
    ),
    _ex(
        "barbell-romanian-deadlift", "Barbell Romanian Deadlift (RDL)", THUMB_BB,
        "Barbell (rod) hip hinge emphasizing eccentric hamstring lengthening and glute power.",
        ["Hamstrings", "Glutes", "Lower Back"], "Intermediate", "Barbell (Rod)",
        ["Hold barbell rod at hips with soft knee bend and proud chest.",
         "Push hips back while keeping the rod brushing down your thighs and shins.",
         "Drive hips forward explosively to stand tall."],
        "Standing tall holding barbell rod against upper thighs.",
        ["Standing lockout (>=165°)", "Hip hinge descent", "Mid-shin stretch (<=105°)", "Concentric lockout"],
        [("Squatting down instead of hinging", "Keep shins nearly vertical and push hips back.")],
        ["left_shoulder", "left_hip", "left_knee", "right_shoulder", "right_hip", "right_knee"],
        "Place camera 2.5m away in side profile.", {"hinge_hip_max": 105.0, "lockout_hip_min": 165.0}
    ),

    # --- ADDITIONAL MACHINE & CABLE EXERCISES (8) ---
    _ex(
        "pec-deck-fly", "Pec Deck / Chest Fly Machine", THUMB_MC,
        "Guided seated fly machine isolating the pectorals with constant tension throughout the arc.",
        ["Chest", "Anterior Deltoids"], "Beginner", "Machine",
        ["Adjust seat so forearms/handles align with mid-chest.",
         "Bring arms together in front of chest in a smooth hugging motion.",
         "Open arms slowly back to a comfortable chest stretch."],
        "Seated upright with arms open on pec deck pads.",
        ["Open chest stretch", "Inward fly contraction", "Center squeeze", "Controlled open"],
        [("Shoulders rolling forward", "Keep chest lifted and back against pad.")],
        UPPER_LM, "Place camera 2m away facing front or 45-degree angle.", {"raise_peak_min": 78.0}
    ),
    _ex(
        "machine-shoulder-press", "Machine Shoulder Press", THUMB_MC,
        "Guided vertical overhead press machine targeting anterior and medial deltoids safely.",
        ["Deltoids", "Triceps", "Upper Chest"], "Beginner", "Machine",
        ["Adjust seat so handles sit just above shoulder height.",
         "Press handles overhead until arms are nearly extended.",
         "Lower smoothly back to starting stop without slamming plates."],
        "Seated upright gripping overhead press machine handles.",
        ["Racked start (<=90°)", "Vertical machine press", "Top extension (>=155°)", "Eccentric return"],
        [("Arching back off seat", "Keep core braced and back flat on pad.")],
        UPPER_LM, "Place camera 2m away facing front or 45-degree angle.", {"press_lockout_elbow_min": 155.0}
    ),
    _ex(
        "machine-lateral-raise", "Machine Lateral Raise", THUMB_MC,
        "Seated resistance machine isolating the lateral deltoids with guided elbow pads.",
        ["Lateral Deltoids", "Shoulders"], "Beginner", "Machine",
        ["Sit upright with outer forearms/elbows resting against the machine pads.",
         "Raise arms out to the sides until upper arms are parallel to floor.",
         "Lower slowly back to sides."],
        "Seated upright with elbows resting against lateral raise pads.",
        ["Arms down (<=30°)", "Lateral abduction", "Shoulder height (~85°)", "Controlled lower"],
        [("Using momentum", "Keep torso pinned to seat back.")],
        FULL_LM, "Place camera 2m away facing direct front.", {"raise_peak_min": 78.0}
    ),
    _ex(
        "leg-extension-machine", "Leg Extension Machine", THUMB_MC,
        "Seated knee-extension machine isolating all four heads of the quadriceps.",
        ["Quadriceps"], "Beginner", "Machine",
        ["Align knee joint with the machine pivot axis and place shin pad above ankles.",
         "Extend legs upward smoothly until knees are straight and quads squeeze.",
         "Lower weight slowly back to 90°."],
        "Seated upright with knees bent 90° behind shin pad.",
        ["90° flexed start", "Quad extension", "Top peak squeeze (>=160°)", "Slow descent"],
        [("Swinging hips off seat", "Hold side handles firmly.")],
        LOWER_LM, "Place camera 2m away in side profile.", {"standing_knee_min": 160.0, "bottom_knee_max": 95.0}
    ),
    _ex(
        "leg-curl-machine", "Seated Leg Curl Machine", THUMB_MC,
        "Guided knee-flexion machine isolating the hamstrings safely through full range of motion.",
        ["Hamstrings", "Calves"], "Beginner", "Machine",
        ["Adjust thigh pad snugly over legs and ankle pad behind heels.",
         "Curl heels downward/backward under the seat by squeezing hamstrings.",
         "Control the return back to straight legs."],
        "Seated with legs extended forward on ankle pad.",
        ["Extended start (>=155°)", "Hamstring curl", "Peak flexion (<=90°)", "Controlled extension"],
        [("Lifting hips off seat", "Keep back flat against backrest.")],
        LOWER_LM, "Place camera 2m away in side profile.", {"standing_knee_min": 155.0, "bottom_knee_max": 90.0}
    ),
    _ex(
        "tricep-pushdown-cable", "Cable Tricep Rope Pushdown", THUMB_MC,
        "High-pulley cable exercise isolating lateral and medial tricep heads with zero joint strain.",
        ["Triceps", "Forearms"], "Beginner", "Machine",
        ["Stand facing high cable pulley gripping rope ends with elbows pinned to ribs.",
         "Push rope downward and spread ends apart at full arm extension.",
         "Allow forearms to rise back to 90° without moving upper arms."],
        "Standing tall with elbows bent 90° at sides gripping cable rope.",
        ["90° start", "Downward pushdown", "Full tricep lockout (>=155°)", "Controlled return"],
        [("Elbows flaring forward", "Pin elbows tightly against your sides.")],
        UPPER_LM, "Place camera 2m away in side profile.", {"lockout_elbow_min": 155.0, "bottom_elbow_max": 95.0}
    ),
    _ex(
        "cable-face-pull", "Cable Face Pull", THUMB_MC,
        "High-pulley rope pull targeting rear deltoids, mid-traps, and rotator cuff posture health.",
        ["Rear Deltoids", "Upper Back", "Traps"], "Beginner", "Machine",
        ["Set pulley at upper-chest/face height and grip rope with thumbs pointing back.",
         "Pull rope toward your forehead while flaring elbows high and wide.",
         "Return slowly to full arm extension."],
        "Standing facing high pulley with arms extended forward.",
        ["Extended start (>=150°)", "Horizontal pull", "Peak external rotation (<=65°)", "Controlled release"],
        [("Leaning back excessively", "Take a staggered stance for stability.")],
        UPPER_LM, "Place camera 2m away at 45-degree side angle.", {"extension_elbow_min": 150.0, "curl_elbow_max": 65.0}
    ),
    _ex(
        "ab-crunch-machine", "Ab Crunch Machine", THUMB_MC,
        "Seated resistance machine flexing the thoracic spine to isolate rectus abdominis.",
        ["Rectus Abdominis", "Core", "Obliques"], "Beginner", "Machine",
        ["Sit upright gripping handles near shoulders with feet hooked under pads.",
         "Exhale and curl chest downward toward your knees using your abs.",
         "Return slowly to upright without letting weights slam."],
        "Seated upright in ab crunch machine.",
        ["Upright start", "Spinal flexion crunch", "Peak ab contraction", "Controlled return"],
        [("Pulling with arms", "Focus on curling ribs toward pelvis.")],
        FULL_LM, "Place camera 2m away in side profile.", {"hinge_hip_max": 115.0}
    ),

    # --- ADDITIONAL BODYWEIGHT EXERCISES (3) ---
    _ex(
        "pull-ups", "Bodyweight Pull-Ups", THUMB_BW,
        "Gold-standard vertical bodyweight pull building lats, upper back, biceps, and grip strength.",
        ["Lats", "Upper Back", "Biceps", "Core"], "Advanced", "Bodyweight",
        ["Grip overhead bar slightly wider than shoulder-width with palms facing away.",
         "Pull chest up toward the bar by driving elbows down to your sides.",
         "Lower smoothly to full dead-hang arm extension."],
        "Dead hang from pull-up bar with arms extended.",
        ["Dead hang (>=155°)", "Vertical pull", "Chin over bar (<=60°)", "Controlled descent"],
        [("Kipping or swinging legs", "Brace core and keep legs steady.")],
        FULL_LM, "Place camera 2.5m away facing front or 3/4 rear.", {"extension_elbow_min": 155.0, "curl_elbow_max": 60.0}
    ),
    _ex(
        "parallel-bar-dips", "Parallel Bar Dips", THUMB_BW,
        "Compound bodyweight pressing movement targeting lower chest, triceps, and anterior deltoids.",
        ["Chest", "Triceps", "Anterior Deltoids"], "Intermediate", "Bodyweight",
        ["Support body on parallel bars with arms locked out and torso slightly leaned forward.",
         "Lower body until elbows bend to ~90°.",
         "Press forcefully back up to full lockout."],
        "Supported on parallel bars with arms straight.",
        ["Top support (>=155°)", "Controlled dip descent", "90° bottom", "Press lockout"],
        [("Shoulders shrugging to ears", "Depress shoulders throughout movement.")],
        FULL_LM, "Place camera 2m away at 45-degree front-side angle.", {"lockout_elbow_min": 155.0, "bottom_elbow_max": 90.0}
    ),
    _ex(
        "glute-bridges", "Bodyweight Glute Bridges", THUMB_BW,
        "Floor-based hip extension exercise activating gluteus maximus and hamstrings with zero equipment.",
        ["Glutes", "Hamstrings", "Core"], "Beginner", "Mat",
        ["Lie on your back with knees bent, feet flat hip-width apart.",
         "Drive through heels to lift hips until shoulders, hips, and knees align.",
         "Squeeze glutes at the top, then lower slowly."],
        "Supine on mat with knees bent and hips resting on floor.",
        ["Floor rest", "Hip extension bridge", "Top alignment (>=165°)", "Controlled lower"],
        [("Overarching lower back", "Tuck pelvis slightly and brace abs.")],
        ["left_shoulder", "left_hip", "left_knee", "right_shoulder", "right_hip", "right_knee"],
        "Place camera 2m away on floor in side profile.", {"lockout_hip_min": 165.0}
    ),
]
