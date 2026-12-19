import pytest
import sys
import os

# Add backend directory to sys.path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["app"] == "FormX AI"

def test_guest_auth():
    response = client.post("/api/v1/auth/guest")
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["is_guest"] is True
    assert data["token_type"] == "bearer"

def test_register_and_login_user():
    import uuid
    test_email = f"athlete_{uuid.uuid4().hex[:8]}@formx.ai"
    test_pw = uuid.uuid4().hex
    reg_resp = client.post(
        "/api/v1/auth/register",
        json={"email": test_email, "password": test_pw, "full_name": "Test Athlete"}
    )
    assert reg_resp.status_code == 201
    response = client.post(
        "/api/v1/auth/login",
        json={"email": test_email, "password": test_pw}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["email"] == test_email

def test_list_exercises():
    response = client.get("/api/v1/exercises")
    assert response.status_code == 200
    exercises = response.json()
    assert len(exercises) >= 6
    slugs = [ex["slug"] for ex in exercises]
    assert "squats" in slugs
    assert "push-ups" in slugs
    assert "bicep-curls" in slugs
    assert "lunges" in slugs
    assert "shoulder-press" in slugs
    assert "plank" in slugs

def test_get_exercise_detail():
    response = client.get("/api/v1/exercises/squats")
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Bodyweight Squats"
    assert "left_knee" in data["relevant_landmarks"]
    assert len(data["instructions"]) >= 3

def test_list_workout_plans():
    response = client.get("/api/v1/workouts/plans")
    assert response.status_code == 200
    plans = response.json()
    assert len(plans) >= 5
    first_plan = plans[0]
    assert "title" in first_plan
    assert "exercises" in first_plan
    assert len(first_plan["exercises"]) >= 1

def test_record_workout_session_and_analytics():
    # Login as guest
    login_resp = client.post("/api/v1/auth/guest")
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Record a workout session
    session_payload = {
        "plan_id": None,
        "exercise_id": 1,
        "session_title": "Squat Form Test",
        "session_type": "single_exercise",
        "status": "completed",
        "started_at": "2026-11-30T08:00:00Z",
        "ended_at": "2026-11-30T08:15:00Z",
        "duration_seconds": 900,
        "total_reps": 30,
        "total_sets": 3,
        "estimated_calories": 95.0,
        "average_form_score": 92.5,
        "form_breakdown": {
            "depth_accuracy": 94.0,
            "tempo_stability": 91.0,
            "symmetry": 93.0
        },
        "session_exercises": [
            {
                "exercise_id": 1,
                "order_index": 1,
                "completed_sets": 3,
                "completed_reps": 30,
                "target_sets": 3,
                "target_reps": 30,
                "average_form_score": 92.5,
                "sets": [
                    {"set_number": 1, "reps": 10, "duration_seconds": 45, "form_score": 95.0},
                    {"set_number": 2, "reps": 10, "duration_seconds": 48, "form_score": 92.0},
                    {"set_number": 3, "reps": 10, "duration_seconds": 50, "form_score": 90.5}
                ]
            }
        ],
        "feedback_events": [
            {
                "exercise_id": 1,
                "timestamp_offset_seconds": 12.5,
                "category": "positive",
                "message": "Excellent squat depth!",
                "joint_measured": "knee_angle",
                "measured_value": 88.0
            }
        ]
    }

    session_resp = client.post("/api/v1/workouts/sessions", json=session_payload, headers=headers)
    assert session_resp.status_code == 201
    session_data = session_resp.json()
    assert session_data["total_reps"] == 30
    assert session_data["average_form_score"] == 92.5

    # Check analytics overview
    analytics_resp = client.get("/api/v1/analytics/overview", headers=headers)
    assert analytics_resp.status_code == 200
    analytics_data = analytics_resp.json()
    assert analytics_data["total_workouts"] >= 1
    assert analytics_data["total_reps"] >= 30
    assert len(analytics_data["personal_bests"]) >= 1

    # Check achievements
    ach_resp = client.get("/api/v1/achievements", headers=headers)
    assert ach_resp.status_code == 200
    achievements = ach_resp.json()
    unlocked = [a for a in achievements if a["unlocked"]]
    # Should have unlocked first_workout and form_master_90
    unlocked_codes = [a["code"] for a in unlocked]
    assert "first_workout" in unlocked_codes
    assert "form_master_90" in unlocked_codes

def test_ai_summary_generation():
    login_resp = client.post("/api/v1/auth/guest")
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    summary_req = {
        "exercises": [{"name": "Bodyweight Squats", "reps": 20, "sets": 2}],
        "total_reps": 20,
        "total_sets": 2,
        "duration_seconds": 360,
        "form_score": 89.0,
        "feedback_messages": ["Maintain knee alignment with toes", "Great depth on rep 8"],
        "user_goal": "Strength"
    }

    resp = client.post("/api/v1/ai/summary", json=summary_req, headers=headers)
    assert resp.status_code == 200
    data = resp.json()
    assert "summary" in data
    assert len(data["highlights"]) >= 2
    assert "form_critique" in data


def test_user_profile_crud():
    login_resp = client.post("/api/v1/auth/guest")
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Get initial profile
    get_res = client.get("/api/v1/users/profile", headers=headers)
    assert get_res.status_code == 200
    profile_data = get_res.json()
    assert "fitness_goal" in profile_data

    # Update profile
    update_payload = {
        "fitness_goal": "Muscle Building",
        "experience_level": "Advanced",
        "workout_duration_pref": 30,
        "height_cm": 182.0,
        "weight_kg": 76.5
    }
    put_res = client.put("/api/v1/users/profile", json=update_payload, headers=headers)
    assert put_res.status_code == 200
    updated_data = put_res.json()
    assert updated_data["fitness_goal"] == "Muscle Building"
    assert updated_data["experience_level"] == "Advanced"
    assert updated_data["height_cm"] == 182.0
    assert updated_data["weight_kg"] == 76.5

def test_user_notifications_crud():
    login_resp = client.post("/api/v1/auth/guest")
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    notif_res = client.get("/api/v1/users/notifications", headers=headers)
    assert notif_res.status_code == 200
    notif_data = notif_res.json()
    assert "workout_reminders" in notif_data

    update_notif = {
        "workout_reminders": False,
        "streak_reminders": True,
        "reminder_time": "07:30"
    }
    put_res = client.put("/api/v1/users/notifications", json=update_notif, headers=headers)
    assert put_res.status_code == 200
    assert put_res.json()["workout_reminders"] is False
    assert put_res.json()["reminder_time"] == "07:30"

def test_recommendations_endpoint():
    login_resp = client.post("/api/v1/auth/guest")
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    rec_res = client.get("/api/v1/workouts/recommendations", headers=headers)
    assert rec_res.status_code == 200
    rec_data = rec_res.json()
    assert rec_data["engine_type"] == "rule_based_transparent"
    assert len(rec_data["recommended_plans"]) >= 1

def test_plan_detail_by_slug():
    res = client.get("/api/v1/workouts/plans/beginner-full-body")
    assert res.status_code == 200
    data = res.json()
    assert data["slug"] == "beginner-full-body"
    assert len(data["exercises"]) >= 1
