import os
import httpx
from typing import List, Dict, Any, Optional
from app.schemas.ai import AISummaryRequest, AISummaryResponse
from app.core.config import settings

def generate_deterministic_summary(data: AISummaryRequest) -> AISummaryResponse:
    mins = data.duration_seconds // 60
    secs = data.duration_seconds % 60
    
    # Form evaluation
    score = data.form_score
    if score >= 88:
        quality = "exceptional"
        critique = "Your movement mechanics were stable throughout with minimal trunk sway and clean joint trajectories."
        focus = "Progressively overload tempo or increase repetition volume while preserving form precision."
    elif score >= 75:
        quality = "solid"
        critique = "Overall movement execution was good. You showed solid control during eccentric descent, with minor depth or lockout variance on final reps."
        focus = "Focus on complete range of motion and consistent breathing cadence at peak contraction."
    else:
        quality = "developing"
        critique = "Noticeable deviations in joint alignment occurred, likely due to muscular fatigue during later sets."
        focus = "Slow down the repetition tempo and verify camera angle positioning to ensure full joint visibility."

    # Highlights
    highlights = [
        f"Completed {data.total_reps} reps across {data.total_sets} sets in {mins}m {secs}s.",
        f"Recorded average movement score of {score:.1f}% ({quality} control).",
    ]
    if data.feedback_messages:
        # Most frequent or last corrective feedback
        unique_feedback = list(dict.fromkeys(data.feedback_messages))
        highlights.append(f"Primary coaching cue noted: '{unique_feedback[0]}'.")

    summary_text = (
        f"Workout successfully logged with {data.total_reps} total repetitions in {mins}m {secs}s. "
        f"Movement tracking showed {quality} biomechanical form, achieving a {score:.1f}% accuracy score. "
        f"{critique}"
    )

    return AISummaryResponse(
        summary=summary_text,
        highlights=highlights,
        form_critique=critique,
        next_session_focus=focus,
        is_ai_generated=False
    )

async def generate_ai_summary(data: AISummaryRequest) -> AISummaryResponse:
    if not settings.GEMINI_API_KEY:
        return generate_deterministic_summary(data)
    
    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={settings.GEMINI_API_KEY}"
        prompt = (
            f"You are FormX AI's elite biomechanics and fitness coach. "
            f"Review this recorded workout session data:\n"
            f"- Exercises: {data.exercises}\n"
            f"- Total Reps: {data.total_reps}, Total Sets: {data.total_sets}\n"
            f"- Duration: {data.duration_seconds} seconds\n"
            f"- Form Score: {data.form_score:.1f}/100\n"
            f"- Live Feedback Flags: {data.feedback_messages}\n"
            f"- Athlete Goal: {data.user_goal}\n"
            f"Provide a concise, encouraging, and technically precise coaching summary. "
            f"Format as JSON with keys: 'summary' (2-3 sentences), 'highlights' (array of 3 strings), "
            f"'form_critique' (1-2 sentences on biomechanics), 'next_session_focus' (1 actionable cue)."
        )

        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(
                url,
                json={
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {"responseMimeType": "application/json"}
                }
            )
            if resp.status_code == 200:
                result = resp.json()
                text = result["candidates"][0]["content"]["parts"][0]["text"]
                import json
                parsed = json.loads(text)
                return AISummaryResponse(
                    summary=parsed.get("summary", ""),
                    highlights=parsed.get("highlights", []),
                    form_critique=parsed.get("form_critique", ""),
                    next_session_focus=parsed.get("next_session_focus", ""),
                    is_ai_generated=True
                )
    except Exception:
        pass

    return generate_deterministic_summary(data)
