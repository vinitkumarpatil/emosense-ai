"""Provider abstraction for the optional LLM companion.

A provider turns a ChatRequest into a short reply string, or returns None to
signal the caller should fall back to the local engine.
"""
from __future__ import annotations

from typing import Optional, Protocol

from ..config import settings
from ..schemas import ChatRequest


class LLMProvider(Protocol):
    name: str

    async def generate(self, req: ChatRequest) -> Optional[str]:
        ...


def get_provider() -> Optional[LLMProvider]:
    """Returns a configured LLM provider, or None to use local replies."""
    if settings.provider == "openai" and settings.openai_api_key:
        from .openai_provider import OpenAIProvider

        return OpenAIProvider()
    if settings.provider == "anthropic" and settings.anthropic_api_key:
        from .anthropic_provider import AnthropicProvider

        return AnthropicProvider()
    return None
