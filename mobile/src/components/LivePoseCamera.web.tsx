import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Camera as CameraIcon } from 'lucide-react-native';
import { NormalizedLandmarks, Landmark } from '../types';
import { Spacing } from '../constants/theme';

export type CameraPoseStatus = 'initializing' | 'loading_model' | 'ready' | 'permission_denied' | 'error';

interface LivePoseCameraProps {
  facing: 'front' | 'back';
  isActive: boolean;
  onLandmarks: (landmarks: NormalizedLandmarks | null) => void;
  onStatusChange?: (status: CameraPoseStatus, message?: string) => void;
}

const MEDIAPIPE_LANDMARK_MAP: Record<number, string> = {
  0: 'nose',
  11: 'left_shoulder',
  12: 'right_shoulder',
  13: 'left_elbow',
  14: 'right_elbow',
  15: 'left_wrist',
  16: 'right_wrist',
  23: 'left_hip',
  24: 'right_hip',
  25: 'left_knee',
  26: 'right_knee',
  27: 'left_ankle',
  28: 'right_ankle',
};

export const LivePoseCamera: React.FC<LivePoseCameraProps> = ({
  facing,
  isActive,
  onLandmarks,
  onStatusChange,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const poseLandmarkerRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<CameraPoseStatus>('initializing');
  const [errorText, setErrorText] = useState<string>('');

  const updateStatus = (newStatus: CameraPoseStatus, msg?: string) => {
    setStatus(newStatus);
    if (msg) setErrorText(msg);
    onStatusChange?.(newStatus, msg);
  };

  const startCameraAndModel = async () => {
    try {
      updateStatus('initializing');

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        updateStatus('error', 'Camera API is not supported in this browser.');
        return;
      }

      // Stop any existing stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facing === 'front' ? 'user' : 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      if (!poseLandmarkerRef.current) {
        updateStatus('loading_model', 'Loading MediaPipe Pose AI model...');
        // Load MediaPipe Tasks Vision at runtime in browser to avoid Metro bundler dynamic import() error
        const loadMediaPipe = new Function(
          'return import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/vision_bundle.mjs")'
        );
        const mp = await loadMediaPipe();
        const vision = await mp.FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm'
        );
        poseLandmarkerRef.current = await mp.PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
      }

      updateStatus('ready');
    } catch (err: any) {
      const msg = err?.name === 'NotAllowedError'
        ? 'Camera permission denied. Please allow camera access in your browser.'
        : err?.message || 'Unable to start camera or pose detection.';
      updateStatus(err?.name === 'NotAllowedError' ? 'permission_denied' : 'error', msg);
    }
  };

  useEffect(() => {
    startCameraAndModel();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [facing]);

  useEffect(() => {
    let animId: number;
    let lastTimestamp = 0;

    const detectFrame = () => {
      const now = performance.now();
      const video = videoRef.current;
      const landmarker = poseLandmarkerRef.current;

      if (
        isActive &&
        status === 'ready' &&
        video &&
        landmarker &&
        video.readyState >= 2 &&
        now - lastTimestamp >= 55
      ) {
        lastTimestamp = now;
        try {
          const result = landmarker.detectForVideo(video, now);
          if (result.landmarks && result.landmarks.length > 0) {
            const rawPose = result.landmarks[0];
            const mapped: NormalizedLandmarks = {};

            // Adjust normalized coordinates for object-fit: cover
            const container = containerRef.current;
            const cWidth = container?.clientWidth || window.innerWidth;
            const cHeight = container?.clientHeight || window.innerHeight;
            const vWidth = video.videoWidth || 1280;
            const vHeight = video.videoHeight || 720;

            const containerAspect = cWidth / cHeight;
            const videoAspect = vWidth / vHeight;

            for (const [idxStr, jointName] of Object.entries(MEDIAPIPE_LANDMARK_MAP)) {
              const idx = Number(idxStr);
              const pt = rawPose[idx];
              if (pt) {
                let adjX = pt.x;
                let adjY = pt.y;

                if (containerAspect > videoAspect) {
                  const scaledHeight = cWidth / videoAspect;
                  const offsetY = (scaledHeight - cHeight) / 2;
                  adjY = (pt.y * scaledHeight - offsetY) / cHeight;
                } else {
                  const scaledWidth = cHeight * videoAspect;
                  const offsetX = (scaledWidth - cWidth) / 2;
                  adjX = (pt.x * scaledWidth - offsetX) / cWidth;
                }

                const lm: Landmark = {
                  x: adjX,
                  y: adjY,
                  z: pt.z,
                  visibility: pt.visibility ?? 1.0,
                };
                mapped[jointName] = lm;
              }
            }

            onLandmarks(mapped);
          } else {
            onLandmarks(null);
          }
        } catch {
          // Ignore transient frame errors
        }
      }

      animId = requestAnimationFrame(detectFrame);
    };

    animId = requestAnimationFrame(detectFrame);
    return () => cancelAnimationFrame(animId);
  }, [isActive, status, onLandmarks]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <div
        ref={containerRef}
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          backgroundColor: '#0F1418',
        }}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: facing === 'front' ? 'scaleX(-1)' : 'none',
          }}
        />
      </div>

      {status !== 'ready' && (
        <View style={styles.overlayContainer}>
          {status === 'initializing' || status === 'loading_model' ? (
            <>
              <ActivityIndicator size="large" color="#C9E8F4" />
              <Text style={styles.statusText}>
                {status === 'loading_model'
                  ? 'Loading MediaPipe Pose Landmarker...'
                  : 'Starting Camera...'}
              </Text>
            </>
          ) : (
            <TouchableOpacity style={styles.retryBox} onPress={startCameraAndModel}>
              <CameraIcon size={36} color="#FFFFFF" />
              <Text style={styles.statusText}>{errorText || 'Tap to enable camera'}</Text>
              <Text style={styles.retryHint}>Tap to retry</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  overlayContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(15, 20, 24, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  retryBox: {
    alignItems: 'center',
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 12,
    textAlign: 'center',
  },
  retryHint: {
    color: '#C9E8F4',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 6,
  },
});
