import base64
import os
import cv2
import numpy as np
import mediapipe as mp
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision as mp_vision
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, Dict, Any

router = APIRouter()

MODEL_PATH = os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))),
    "assets",
    "pose_landmarker_lite.task",
)

LANDMARK_INDEX_MAP = {
    0: "nose",
    11: "left_shoulder",
    12: "right_shoulder",
    13: "left_elbow",
    14: "right_elbow",
    15: "left_wrist",
    16: "right_wrist",
    23: "left_hip",
    24: "right_hip",
    25: "left_knee",
    26: "right_knee",
    27: "left_ankle",
    28: "right_ankle",
}

_landmarker = None

def get_landmarker():
    global _landmarker
    if _landmarker is None and os.path.exists(MODEL_PATH):
        base_options = mp_python.BaseOptions(model_asset_path=MODEL_PATH)
        options = mp_vision.PoseLandmarkerOptions(
            base_options=base_options,
            running_mode=mp_vision.RunningMode.IMAGE,
            num_poses=1,
            min_pose_detection_confidence=0.45,
            min_pose_presence_confidence=0.45,
            min_tracking_confidence=0.45,
        )
        _landmarker = mp_vision.PoseLandmarker.create_from_options(options)
    return _landmarker


class PoseDetectRequest(BaseModel):
    image_base64: str
    facing: Optional[str] = "front"
    is_portrait: Optional[bool] = True


class PoseDetectResponse(BaseModel):
    landmarks: Optional[Dict[str, Any]] = None


@router.post("/detect", response_model=PoseDetectResponse)
def detect_pose(req: PoseDetectRequest):
    landmarker = get_landmarker()
    if landmarker is None:
        return PoseDetectResponse(landmarks=None)

    try:
        b64 = req.image_base64
        if "," in b64:
            b64 = b64.split(",", 1)[1]
        img_bytes = base64.b64decode(b64)
        np_arr = np.frombuffer(img_bytes, np.uint8)
        bgr = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        if bgr is None:
            return PoseDetectResponse(landmarks=None)

        # Downscale large mobile camera captures for fast inference
        h, w = bgr.shape[:2]
        max_dim = 384
        if max(h, w) > max_dim:
            scale = max_dim / max(h, w)
            bgr = cv2.resize(bgr, (int(w * scale), int(h * scale)))

        # If phone is in portrait but skipProcessing=true sent raw landscape sensor frame, rotate upright
        h, w = bgr.shape[:2]
        if req.is_portrait and w > h:
            if req.facing == "front":
                bgr = cv2.rotate(bgr, cv2.ROTATE_90_COUNTERCLOCKWISE)
            else:
                bgr = cv2.rotate(bgr, cv2.ROTATE_90_CLOCKWISE)

        rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        result = landmarker.detect(mp_image)

        if not result.pose_landmarks:
            return PoseDetectResponse(landmarks=None)

        raw_pose = result.pose_landmarks[0]
        mapped: Dict[str, Any] = {}
        for idx, name in LANDMARK_INDEX_MAP.items():
            if idx < len(raw_pose):
                pt = raw_pose[idx]
                mapped[name] = {
                    "x": float(pt.x),
                    "y": float(pt.y),
                    "z": float(pt.z),
                    "visibility": float(getattr(pt, "visibility", 1.0)),
                }

        return PoseDetectResponse(landmarks=mapped)
    except Exception:
        return PoseDetectResponse(landmarks=None)
