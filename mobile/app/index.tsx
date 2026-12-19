import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Spacing, BorderRadius } from '../src/constants/theme';
import { storage } from '../src/services/storage';

export default function SplashScreen() {
  const router = useRouter();
  const [loadingText, setLoadingText] = useState('Initializing AI Form Engine...');

  useEffect(() => {
    let mounted = true;

    async function checkStateAndNavigate() {
      // Small pause for branded splash experience
      await new Promise((r) => setTimeout(r, 1200));
      if (!mounted) return;

      const onboardingDone = await storage.isOnboardingCompleted();
      const token = await storage.getToken();

      if (!onboardingDone) {
        router.replace('/onboarding');
      } else if (!token) {
        router.replace('/(auth)/login');
      } else {
        router.replace('/(tabs)');
      }
    }

    checkStateAndNavigate();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.logoBadge}>
        <View style={styles.innerSquare}>
          <Text style={styles.logoLetter}>FX</Text>
        </View>
      </View>

      <Text style={styles.brandTitle}>FormX AI</Text>
      <Text style={styles.tagline}>Move Smarter. Train Better.</Text>

      <View style={styles.bottomContainer}>
        <ActivityIndicator size="small" color={Colors.textSecondary} />
        <Text style={styles.loadingText}>{loadingText}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  logoBadge: {
    width: 104,
    height: 104,
    borderRadius: 32,
    backgroundColor: Colors.skyBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    shadowColor: '#BFDDEB',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 8,
  },
  innerSquare: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoLetter: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -0.5,
  },
  brandTitle: {
    fontSize: 34,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -0.8,
  },
  tagline: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    letterSpacing: 0.2,
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 54,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textMuted,
    marginTop: Spacing.sm,
  },
});
