import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { storage } from './storage';
import { ExerciseDefinition, WorkoutPlan, AnalyticsData, AchievementItem, UserProfile } from '../types';

function getApiBaseUrl(): string {
  if (Platform.OS === 'web') {
    return 'http://127.0.0.1:8000/api/v1';
  }
  // On physical mobile devices running Expo Go / Dev Client, extract the dev machine's LAN IP
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    return `http://${host}:8000/api/v1`;
  }
  // Android emulator fallback
  return 'http://10.0.2.2:8000/api/v1';
}

const API_BASE_URL = getApiBaseUrl();

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = await storage.getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData.detail || `HTTP Error ${response.status}: ${response.statusText}`;
    throw new Error(message);
  }

  return response.json();
}

export const api = {
  // Auth
  async register(data: { email: string; password: string; full_name?: string }) {
    const res = await request<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (res.access_token) {
      await storage.setToken(res.access_token);
      await storage.setUser(res);
    }
    return res;
  },

  async login(data: { email: string; password: string }) {
    const res = await request<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (res.access_token) {
      await storage.setToken(res.access_token);
      await storage.setUser(res);
    }
    return res;
  },

  async guestLogin() {
    const res = await request<any>('/auth/guest', {
      method: 'POST',
    });
    if (res.access_token) {
      await storage.setToken(res.access_token);
      await storage.setUser(res);
    }
    return res;
  },

  async getCurrentUser() {
    return request<any>('/auth/me');
  },

  // User & Profile
  async getProfile(): Promise<UserProfile> {
    return request<UserProfile>('/users/profile');
  },

  async updateProfile(data: Partial<UserProfile>): Promise<UserProfile> {
    return request<UserProfile>('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async getNotifications() {
    return request<any>('/users/notifications');
  },

  async updateNotifications(data: any) {
    return request<any>('/users/notifications', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  // Exercises
  async getExercises(difficulty?: string): Promise<ExerciseDefinition[]> {
    const query = difficulty ? `?difficulty=${difficulty}` : '';
    return request<ExerciseDefinition[]>(`/exercises${query}`);
  },

  async getExercise(slug: string): Promise<ExerciseDefinition> {
    return request<ExerciseDefinition>(`/exercises/${slug}`);
  },

  // Workouts
  async getWorkoutPlans(): Promise<WorkoutPlan[]> {
    return request<WorkoutPlan[]>('/workouts/plans');
  },

  async getWorkoutPlan(slug: string): Promise<WorkoutPlan> {
    return request<WorkoutPlan>(`/workouts/plans/${slug}`);
  },

  async getRecommendations() {
    return request<any>('/workouts/recommendations');
  },

  async recordSession(sessionData: any) {
    return request<any>('/workouts/sessions', {
      method: 'POST',
      body: JSON.stringify(sessionData),
    });
  },

  async getSessions(limit = 30) {
    return request<any[]>(`/workouts/sessions?limit=${limit}`);
  },

  async getSessionDetail(id: number) {
    return request<any>(`/workouts/sessions/${id}`);
  },

  // Analytics & Achievements
  async getAnalytics(): Promise<AnalyticsData> {
    return request<AnalyticsData>('/analytics/overview');
  },

  async getAchievements(): Promise<AchievementItem[]> {
    return request<AchievementItem[]>('/achievements');
  },

  // AI Summary
  async generateAISummary(data: any) {
    return request<any>('/ai/summary', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Real-time Pose Detection (for native mobile camera frames)
  async detectPose(
    imageBase64: string,
    facing: 'front' | 'back' = 'front',
    isPortrait: boolean = true
  ): Promise<{ landmarks: any | null }> {
    return request<{ landmarks: any | null }>('/pose/detect', {
      method: 'POST',
      body: JSON.stringify({
        image_base64: imageBase64,
        facing,
        is_portrait: isPortrait,
      }),
    });
  },
};
