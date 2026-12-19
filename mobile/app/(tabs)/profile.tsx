import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  User as UserIcon,
  Award,
  Bell,
  Camera,
  Shield,
  LogOut,
  ChevronRight,
  Flame,
  CheckCircle2,
  Lock,
  Edit2,
  X,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Shadows } from '../../src/constants/theme';
import { PastelCard, StatCard } from '../../src/components/Card';
import { SectionHeader } from '../../src/components/SectionHeader';
import { Button } from '../../src/components/Button';
import { api } from '../../src/services/api';
import { storage } from '../../src/services/storage';
import { AchievementItem, UserProfile } from '../../src/types';

export default function ProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [userName, setUserName] = useState('Alex Rivera');
  const [userEmail, setUserEmail] = useState('athlete@formx.ai');
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);

  // Edit form states
  const [editGoal, setEditGoal] = useState('Strength');
  const [editLevel, setEditLevel] = useState('Intermediate');
  const [editHeight, setEditHeight] = useState('175');
  const [editWeight, setEditWeight] = useState('70');

  useEffect(() => {
    async function loadProfile() {
      try {
        const user = await storage.getUser();
        if (user) {
          if (user.full_name) setUserName(user.full_name);
          if (user.email) setUserEmail(user.email);
        }

        const [prof, ach] = await Promise.all([
          api.getProfile().catch(() => null),
          api.getAchievements().catch(() => []),
        ]);

        if (prof) {
          setProfile(prof);
          setEditGoal(prof.fitness_goal);
          setEditLevel(prof.experience_level);
          setEditHeight(String(prof.height_cm || 175));
          setEditWeight(String(prof.weight_kg || 70));
        }
        setAchievements(ach);
      } catch (e) {
        console.error('Error loading profile', e);
      }
    }
    loadProfile();
  }, []);

  const handleSaveProfile = async () => {
    try {
      const updated = await api.updateProfile({
        fitness_goal: editGoal,
        experience_level: editLevel,
        height_cm: parseFloat(editHeight) || 175,
        weight_kg: parseFloat(editWeight) || 70,
      });
      setProfile(updated);
      setShowEditModal(false);
      Alert.alert('Profile Updated', 'Your fitness preferences have been saved.');
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to update profile');
    }
  };

  const handleLogout = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await storage.clearAll();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const showPrivacyModal = () => {
    Alert.alert(
      'Privacy & Computer Vision Policy',
      'FormX AI processes video streams strictly on-device using local pose estimation. No raw camera frames or videos are uploaded to the cloud or saved without explicit consent.'
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Athlete Profile</Text>
          <Text style={styles.subtitle}>Personal settings and achievements</Text>
        </View>

        {/* User Card */}
        <PastelCard backgroundColor="#FFFFFF" style={styles.userCard}>
          <View style={styles.userRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{userName[0] || 'A'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>{userName}</Text>
              <Text style={styles.userEmail}>{userEmail}</Text>
              <View style={styles.badgeRow}>
                <View style={styles.profileBadge}>
                  <Text style={styles.profileBadgeText}>
                    {profile?.fitness_goal || 'Strength'}
                  </Text>
                </View>
                <View style={[styles.profileBadge, { backgroundColor: Colors.skyBlue }]}>
                  <Text style={styles.profileBadgeText}>
                    {profile?.experience_level || 'Intermediate'}
                  </Text>
                </View>
              </View>
            </View>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => setShowEditModal(true)}
            >
              <Edit2 size={16} color={Colors.text} />
            </TouchableOpacity>
          </View>
        </PastelCard>

        {/* Physical Stats Row */}
        <View style={styles.statsRow}>
          <StatCard
            label="HEIGHT"
            value={profile?.height_cm || 178}
            unit="cm"
            backgroundColor={Colors.skyBlue}
          />
          <StatCard
            label="WEIGHT"
            value={profile?.weight_kg || 72}
            unit="kg"
            backgroundColor={Colors.softPink}
          />
          <StatCard
            label="DURATION"
            value={profile?.workout_duration_pref || 20}
            unit="min"
            backgroundColor={Colors.mintGreen}
          />
        </View>

        {/* Achievements Section */}
        <SectionHeader
          title="Milestone Badges"
          subtitle="Achievements unlocked through real workouts"
        />

        <View style={styles.achievementsGrid}>
          {achievements.map((ach) => (
            <View
              key={ach.id}
              style={[
                styles.achievementBadgeItem,
                ach.unlocked
                  ? { backgroundColor: ach.badge_color || Colors.mintGreen }
                  : styles.lockedBadge,
                Shadows.soft,
              ]}
            >
              <View style={styles.achIconCircle}>
                {ach.unlocked ? (
                  <CheckCircle2 size={18} color="#185A24" />
                ) : (
                  <Lock size={16} color={Colors.textMuted} />
                )}
              </View>
              <Text style={[styles.achTitle, !ach.unlocked && styles.lockedText]}>
                {ach.title}
              </Text>
              <Text style={styles.achDesc} numberOfLines={2}>
                {ach.description}
              </Text>
            </View>
          ))}
        </View>

        {/* Settings List */}
        <SectionHeader title="Preferences & Security" />

        <PastelCard backgroundColor="#FFFFFF" style={styles.settingsCard}>
          <View style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <Bell size={18} color={Colors.text} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Workout Reminders</Text>
              <Text style={styles.settingSub}>Scheduled routine reminders</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#E2E6EA', true: Colors.mintGreen }}
            />
          </View>

          <TouchableOpacity
            style={styles.settingItem}
            activeOpacity={0.7}
            onPress={showPrivacyModal}
          >
            <View style={styles.settingIcon}>
              <Camera size={18} color={Colors.text} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Camera & On-Device Vision</Text>
              <Text style={styles.settingSub}>Zero video uploaded or saved</Text>
            </View>
            <ChevronRight size={18} color={Colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            activeOpacity={0.7}
            onPress={showPrivacyModal}
          >
            <View style={styles.settingIcon}>
              <Shield size={18} color={Colors.text} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Privacy Policy</Text>
              <Text style={styles.settingSub}>Local inference security</Text>
            </View>
            <ChevronRight size={18} color={Colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.settingItem, { borderBottomWidth: 0 }]}
            activeOpacity={0.7}
            onPress={handleLogout}
          >
            <View style={[styles.settingIcon, { backgroundColor: '#FDECEB' }]}>
              <LogOut size={18} color="#D93025" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingLabel, { color: '#D93025' }]}>
                Sign Out
              </Text>
            </View>
            <ChevronRight size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        </PastelCard>

        {/* Edit Profile Modal */}
        <Modal
          visible={showEditModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowEditModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Edit Fitness Profile</Text>
                <TouchableOpacity onPress={() => setShowEditModal(false)}>
                  <X size={20} color={Colors.text} />
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>PRIMARY GOAL</Text>
              <TextInput
                style={styles.input}
                value={editGoal}
                onChangeText={setEditGoal}
                placeholder="Strength, Mobility, etc."
              />

              <Text style={[styles.inputLabel, { marginTop: 12 }]}>EXPERIENCE LEVEL</Text>
              <TextInput
                style={styles.input}
                value={editLevel}
                onChangeText={setEditLevel}
                placeholder="Beginner, Intermediate, Advanced"
              />

              <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>HEIGHT (CM)</Text>
                  <TextInput
                    style={styles.input}
                    value={editHeight}
                    onChangeText={setEditHeight}
                    keyboardType="numeric"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>WEIGHT (KG)</Text>
                  <TextInput
                    style={styles.input}
                    value={editWeight}
                    onChangeText={setEditWeight}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <Button
                title="Save Changes"
                onPress={handleSaveProfile}
                variant="primary"
                size="lg"
                style={{ marginTop: 20 }}
              />
            </View>
          </View>
        </Modal>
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
  userCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primaryBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.text,
  },
  userName: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
  },
  userEmail: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  profileBadge: {
    backgroundColor: Colors.mintGreen,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: BorderRadius.full,
  },
  profileBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.text,
  },
  editButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F4F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: Spacing.md,
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: Spacing.md,
  },
  achievementBadgeItem: {
    width: '48%',
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
  },
  lockedBadge: {
    backgroundColor: '#EAEFF2',
    opacity: 0.7,
  },
  achIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  achTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
  },
  lockedText: {
    color: Colors.textMuted,
  },
  achDesc: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 4,
    lineHeight: 14,
  },
  settingsCard: {
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F7FA',
    gap: 12,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F4F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  settingSub: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#F4F7F9',
    borderRadius: BorderRadius.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    borderWidth: 1,
    borderColor: '#E5EBF0',
  },
});
