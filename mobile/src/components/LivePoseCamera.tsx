import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Camera as CameraIcon } from 'lucide-react-native';
import { NormalizedLandmarks } from '../types';
import { api } from '../services/api';
import { Spacing } from '../constants/theme';

export type CameraPoseStatus = 'initializing' | 'loading_model' | 'ready' | 'permission_denied' | 'error';

interface LivePoseCameraProps {
  facing: 'front' | 'back';
  isActive: boolean;
  onLandmarks: (landmarks: NormalizedLandmarks | null) => void;
  onStatusChange?: (status: CameraPoseStatus, message?: string) => void;
}

export const LivePoseCamera: React.FC<LivePoseCameraProps> = React.memo(({
  facing,
  isActive,
  onLandmarks,
  onStatusChange,
}) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraReady, setCameraReady] = useState(false);
  const [mountError, setMountError] = useState<string | null>(null);
  const requestedOnceRef = useRef(false);
  const cameraRef = useRef<CameraView | null>(null);
  const onLandmarksRef = useRef(onLandmarks);
  onLandmarksRef.current = onLandmarks;

  useEffect(() => {
    if (!permission) {
      onStatusChange?.('initializing');
      return;
    }

    if (!permission.granted) {
      if (permission.canAskAgain && !requestedOnceRef.current) {
        requestedOnceRef.current = true;
        requestPermission();
      }
      onStatusChange?.('permission_denied', 'Camera permission required.');
      onLandmarksRef.current(null);
    } else {
      onStatusChange?.('ready');
    }
  }, [permission]);

  // Capture silent low-res frames from native phone camera and detect real MediaPipe landmarks
  useEffect(() => {
    if (!isActive || !permission?.granted || !cameraReady) {
      return;
    }

    let cancelled = false;

    const loop = async () => {
      while (!cancelled) {
        try {
          if (cameraRef.current) {
            const photo = await cameraRef.current.takePictureAsync({
              base64: true,
              quality: 0.15,
              shutterSound: false,
              skipProcessing: true,
            });
            if (!cancelled && photo?.base64) {
              const res = await api.detectPose(photo.base64, facing, true);
              if (!cancelled) {
                onLandmarksRef.current(res.landmarks || null);
              }
            }
          }
        } catch {
          // Ignore transient capture/network errors during active session
        }
        await new Promise((r) => setTimeout(r, 420));
      }
    };

    loop();

    return () => {
      cancelled = true;
    };
  }, [isActive, permission?.granted, cameraReady, facing]);

  if (!permission?.granted) {
    return (
      <View style={[StyleSheet.absoluteFill, styles.darkCameraBackground]}>
        <TouchableOpacity style={styles.permissionPrompt} onPress={requestPermission}>
          <CameraIcon size={36} color="#FFFFFF" />
          <Text style={styles.permissionPromptText}>
            Tap to enable camera for live form detection
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (mountError) {
    return (
      <View style={[StyleSheet.absoluteFill, styles.darkCameraBackground]}>
        <Text style={styles.permissionPromptText}>Camera error: {mountError}</Text>
      </View>
    );
  }

  return (
    <CameraView
      ref={cameraRef}
      style={StyleSheet.absoluteFill}
      facing={facing}
      animateShutter={false}
      onCameraReady={() => setCameraReady(true)}
      onMountError={(e) => {
        setMountError(e.message || 'Unable to start camera');
        onStatusChange?.('error', e.message);
      }}
    />
  );
});

const styles = StyleSheet.create({
  darkCameraBackground: {
    backgroundColor: '#151C22',
    justifyContent: 'center',
    alignItems: 'center',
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
});
