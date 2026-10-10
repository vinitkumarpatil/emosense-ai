"""Anthropic Messages API provider. Uses httpx directly."""
from __future__ import annotations

from typing import Optional

import httpx

from ..config import settings
from ..prompt import SYSTEM_PROMPT, build_user_content
from ..schemas import ChatRequest


class AnthropicProvider:
    name = "anthropic"

    async def generate(self, req: ChatRequest) -> Optional[str]:
        url = "https://api.anthropic.com/v1/messages"
        payload = {
            "model": settings.anthropic_model,
            "max_tokens": 200,
            "system": SYSTEM_PROMPT,
            "messages": [{"role": "user", "content": build_user_content(req)}],
        }
        headers = {
            "x-api-key": settings.anthropic_api_key or "",
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
        }
        try:
            async with httpx.AsyncClient(timeout=20) as client:
                resp = await client.post(url, json=payload, headers=headers)
                resp.raise_for_status()
                data = resp.json()
                # Messages API returns a list of content blocks.
                blocks = data.get("content", [])
                text = "".join(b.get("text", "") for b in blocks if b.get("type") == "text")
                return text.strip() or None
        except Exception:
            return None
