"""Pydantic request/response models for the companion API."""
from __future__ import annotations

from typing import Literal, Optional

from pydantic import BaseModel, Field

EmotionLabel = Literal[
    "neutral", "happy", "sad", "angry", "fearful", "disgusted", "surprised"
]
CompanionStyle = Literal["supportive", "funny", "motivational", "calm"]


class ChatRequest(BaseModel):
    # Only tiny text fields ever reach the server — never images or video.
    emotion: EmotionLabel = "neutral"
    confidence: float = Field(0.0, ge=0.0, le=1.0)
    uncertain: bool = True
    style: CompanionStyle = "supportive"
    userMessage: Optional[str] = Field(default=None, max_length=2000)
    selfReportedMood: Optional[EmotionLabel] = None


class Activity(BaseModel):
    kind: Literal["breathing", "grounding", "habit", "joke", "reflection"]
    title: str
    steps: list[str]


class ChatResponse(BaseModel):
    text: str
    source: Literal["local", "llm"]
    provider: Optional[str] = None
    activity: Optional[Activity] = None


class HealthResponse(BaseModel):
    ok: bool
    llmConfigured: bool
    provider: Optional[str] = None
