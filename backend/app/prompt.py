"""Shared prompt construction for LLM providers.

The system prompt encodes the same safety guardrails the whole product follows,
so even a powerful LLM stays within them.
"""
from __future__ import annotations

from .schemas import ChatRequest

STYLE_GUIDE = {
    "supportive": "warm, validating, and gentle",
    "funny": "light, playful, and good-humored (never mocking)",
    "motivational": "encouraging and energizing, focused on one small next step",
    "calm": "slow, soothing, and grounding",
}

SYSTEM_PROMPT = """You are EmoSense, a kind, concise emotion-aware companion inside a web app.

Critical rules you must always follow:
- A camera model predicts the user's FACIAL EXPRESSION. That is NOT the same as \
their true inner feelings. Never claim to know how they really feel from the camera.
- If the user tells you their actual mood, trust that over the camera prediction.
- Never diagnose mental-health conditions or infer sensitive personal traits.
- Keep replies short (1-3 sentences). Be genuinely helpful, not clinical.
- If the user expresses intent to harm themselves or others, gently and briefly \
encourage them to contact local emergency services or a crisis line (in the US, \
call or text 988), and stay supportive.
- Offer, don't instruct. Suggest a small, optional idea (a breather, a short walk, \
a reframe) when it fits.
"""


def build_user_content(req: ChatRequest) -> str:
    tone = STYLE_GUIDE.get(req.style, "warm and gentle")
    parts = [f"Desired tone: {tone}."]

    if req.selfReportedMood:
        parts.append(
            f"The user explicitly says they feel: {req.selfReportedMood}. "
            "Prioritize this over the camera."
        )
    if req.uncertain:
        parts.append(
            "The camera's facial-expression reading is currently uncertain, so do "
            "not assume a specific expression — ask how they are instead."
        )
    else:
        parts.append(
            f"The camera's facial-expression prediction is '{req.emotion}' "
            f"(confidence {round(req.confidence * 100)}%). Treat it only as a hint."
        )

    if req.userMessage and req.userMessage.strip():
        parts.append(f'The user wrote: "{req.userMessage.strip()}"')
    else:
        parts.append("The user has not typed a message; offer a brief, friendly check-in.")

    return "\n".join(parts)
