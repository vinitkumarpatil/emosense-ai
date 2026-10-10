"""EmoSense AI backend — a small FastAPI service that provides the optional
AI-companion replies. It works with no API key (local rule-based replies) and
only ever receives short text fields — never images or video frames.
"""
from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .companion import local_reply
from .config import settings
from .providers.base import get_provider
from .schemas import Activity, ChatRequest, ChatResponse, HealthResponse

app = FastAPI(title="EmoSense AI backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/api/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    return HealthResponse(
        ok=True,
        llmConfigured=settings.llm_configured(),
        provider=settings.provider if settings.llm_configured() else None,
    )


@app.post("/api/chat", response_model=ChatResponse)
async def chat(req: ChatRequest) -> ChatResponse:
    provider = get_provider()
    if provider is not None:
        text = await provider.generate(req)
        if text:
            return ChatResponse(text=text, source="llm", provider=provider.name)

    # Fallback: fully local, no network, no key required.
    text, activity = local_reply(req)
    return ChatResponse(
        text=text,
        source="local",
        provider="local",
        activity=Activity(**activity) if activity else None,
    )
