import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, Spacing, BorderRadius, Shadows } from '../src/constants/theme';
import { Button } from '../src/components/Button';
import { storage } from '../src/services/storage';

const FITNESS_GOALS = [
  { id: 'General Fitness', title: 'General Fitness', desc: 'Daily functional health & endurance' },
  { id: 'Strength', title: 'Strength & Power', desc: 'Build raw muscular force & stability' },
  { id: 'Muscle Building', title: 'Muscle Building', desc: 'Hypertrophy & body toning' },
  { id: 'Weight Loss', title: 'Weight Loss', desc: 'Caloric burn & high movement cadence' },
  { id: 'Mobility', title: 'Mobility & Posture', desc: 'Joint alignment & flexibility' },
];

const EXPERIENCE_LEVELS = [
  { id: 'Beginner', title: 'Beginner', desc: 'New to fitness or movement tracking' },
  { id: 'Intermediate', title: 'Intermediate', desc: 'Exercise regularly, want form polish' },
  { id: 'Advanced', title: 'Advanced', desc: 'Experienced athlete seeking perfection' },
];

const DURATIONS = [15, 20, 30, 45];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function OnboardingScreen() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState('Strength');
  const [level, setLevel] = useState('Intermediate');
  const [duration, setDuration] = useState(20);
  const [selectedDays, setSelectedDays] = useState<string[]>(['Mon', 'Wed', 'Fri']);

  const toggleDay = (day: string) => {
    if (selectedDays.includes(day)) {
      if (selectedDays.length > 1) {
        setSelectedDays(selectedDays.filter((d) => d !== day));
      }
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleNext = async () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      await storage.setOnboardingCompleted();
      // Store preferences locally or send to backend
      const pref = { goal, level, duration, selectedDays };
      await storage.setUser({ profile: pref });
      router.replace('/(auth)/login');
    }
  };

  const handleSkip = async () => {
    await storage.setOnboardingCompleted();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <View style={styles.progressContainer}>
          {[1, 2, 3].map((s) => (
            <View
              key={s}
              style={[
                styles.stepDot,
                step >= s ? styles.stepDotActive : null,
              ]}
            />
          ))}
        </View>
        <TouchableOpacity onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {step === 1 && (
          <View>
            <View style={[styles.badgePill, { backgroundColor: Colors.skyBlue }]}>
              <Text style={styles.badgePillText}>STEP 1 OF 3</Text>
            </View>
            <Text style={styles.headerTitle}>What is your primary training goal?</Text>
            <Text style={styles.headerSubtitle}>
              FormX AI tailors real-time computer-vision coaching cues to your goal.
            </Text>

            <View style={styles.optionsList}>
              {FITNESS_GOALS.map((g) => {
                const isSelected = goal === g.id;
                return (
                  <TouchableOpacity
                    key={g.id}
                    activeOpacity={0.8}
                    onPress={() => setGoal(g.id)}
                    style={[
                      styles.choiceCard,
                      isSelected ? styles.choiceCardSelected : null,
                    ]}
                  >
                    <View style={styles.choiceHeader}>
                      <Text style={[styles.choiceTitle, isSelected ? styles.choiceTitleSelected : null]}>
                        {g.title}
                      </Text>
                      <View style={[styles.radioCircle, isSelected ? styles.radioSelected : null]} />
                    </View>
                    <Text style={styles.choiceDesc}>{g.desc}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {step === 2 && (
          <View>
            <View style={[styles.badgePill, { backgroundColor: Colors.softPink }]}>
              <Text style={styles.badgePillText}>STEP 2 OF 3</Text>
            </View>
            <Text style={styles.headerTitle}>Select your fitness experience level</Text>
            <Text style={styles.headerSubtitle}>
              Helps us calibrate joint angle thresholds and exercise complexity.
            </Text>

            <View style={styles.optionsList}>
              {EXPERIENCE_LEVELS.map((lvl) => {
                const isSelected = level === lvl.id;
                return (
                  <TouchableOpacity
                    key={lvl.id}
                    activeOpacity={0.8}
                    onPress={() => setLevel(lvl.id)}
                    style={[
                      styles.choiceCard,
                      isSelected ? styles.choiceCardSelectedPink : null,
                    ]}
                  >
                    <View style={styles.choiceHeader}>
                      <Text style={[styles.choiceTitle, isSelected ? styles.choiceTitleSelected : null]}>
                        {lvl.title}
                      </Text>
                      <View style={[styles.radioCircle, isSelected ? styles.radioSelectedPink : null]} />
                    </View>
                    <Text style={styles.choiceDesc}>{lvl.desc}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {step === 3 && (
          <View>
            <View style={[styles.badgePill, { backgroundColor: Colors.mintGreen }]}>
              <Text style={styles.badgePillText}>FINAL STEP</Text>
            </View>
            <Text style={styles.headerTitle}>Workout routine & duration preferences</Text>
            <Text style={styles.headerSubtitle}>
              Choose how long and often you want to train each week.
            </Text>

            <Text style={styles.sectionLabel}>TARGET DURATION (MINUTES)</Text>
            <View style={styles.durationRow}>
              {DURATIONS.map((d) => {
                const isSelected = duration === d;
                return (
                  <TouchableOpacity
                    key={d}
                    onPress={() => setDuration(d)}
                    style={[
                      styles.durationPill,
                      isSelected ? styles.durationPillSelected : null,
                    ]}
                  >
                    <Text
                      style={[
                        styles.durationText,
                        isSelected ? styles.durationTextSelected : null,
                      ]}
                    >
                      {d}m
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.sectionLabel, { marginTop: Spacing.lg }]}>
              PREFERRED TRAINING DAYS
            </Text>
            <View style={styles.daysRow}>
              {DAYS.map((day) => {
                const isSelected = selectedDays.includes(day);
                return (
                  <TouchableOpacity
                    key={day}
                    onPress={() => toggleDay(day)}
                    style={[
                      styles.dayButton,
                      isSelected ? styles.dayButtonSelected : null,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        isSelected ? styles.dayTextSelected : null,
                      ]}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={step === 3 ? 'Get Started' : 'Continue'}
          onPress={handleNext}
          variant="primary"
          size="lg"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepDot: {
    width: 28,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E2E6EB',
  },
  stepDotActive: {
    backgroundColor: Colors.text,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  content: {
    padding: Spacing.md,
    paddingBottom: 40,
  },
  badgePill: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.xs,
  },
  badgePillText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: 0.5,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -0.6,
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.lg,
  },
  optionsList: {
    gap: 12,
  },
  choiceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    borderWidth: 1.5,
    borderColor: '#E8ECF0',
  },
  choiceCardSelected: {
    borderColor: '#3B7A99',
    backgroundColor: '#F3FAFD',
  },
  choiceCardSelectedPink: {
    borderColor: '#BD508A',
    backgroundColor: '#FDF5FA',
  },
  choiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  choiceTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.text,
  },
  choiceTitleSelected: {
    color: Colors.text,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#D0D5DD',
  },
  radioSelected: {
    borderColor: '#3B7A99',
    backgroundColor: Colors.primaryBlue,
  },
  radioSelectedPink: {
    borderColor: '#BD508A',
    backgroundColor: Colors.softPink,
  },
  choiceDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 0.6,
    marginBottom: Spacing.sm,
  },
  durationRow: {
    flexDirection: 'row',
    gap: 12,
  },
  durationPill: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E8ECF0',
  },
  durationPillSelected: {
    backgroundColor: Colors.mintGreen,
    borderColor: '#5FA66A',
  },
  durationText: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  durationTextSelected: {
    color: '#133D19',
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayButton: {
    width: 44,
    height: 48,
    borderRadius: BorderRadius.md,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E8ECF0',
  },
  dayButtonSelected: {
    backgroundColor: Colors.primaryBlue,
    borderColor: '#3B7A99',
  },
  dayText: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.textSecondary,
  },
  dayTextSelected: {
    color: '#1A3F50',
  },
  footer: {
    padding: Spacing.md,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: '#EBEFF2',
  },
});
