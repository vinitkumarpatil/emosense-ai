"""OpenAI-compatible chat-completions provider (OpenAI, Groq, Together, Azure,
or any local server that speaks the same API). Uses httpx directly to avoid a
heavy SDK dependency."""
from __future__ import annotations

from typing import Optional

import httpx

from ..config import settings
from ..prompt import SYSTEM_PROMPT, build_user_content
from ..schemas import ChatRequest


class OpenAIProvider:
    name = "openai"

    async def generate(self, req: ChatRequest) -> Optional[str]:
        url = f"{settings.openai_base_url.rstrip('/')}/chat/completions"
        payload = {
            "model": settings.openai_model,
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": build_user_content(req)},
            ],
            "max_tokens": 200,
            "temperature": 0.8,
        }
        headers = {"Authorization": f"Bearer {settings.openai_api_key}"}
        try:
            async with httpx.AsyncClient(timeout=20) as client:
                resp = await client.post(url, json=payload, headers=headers)
                resp.raise_for_status()
                data = resp.json()
                return data["choices"][0]["message"]["content"].strip()
        except Exception:
            # Any failure (network, auth, rate limit) -> caller falls back to local.
            return None
