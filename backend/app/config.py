"""Runtime configuration loaded from environment variables / .env.

We deliberately avoid pydantic-settings and read plain environment variables so
the backend has the smallest possible dependency surface. Secrets (API keys)
only ever live here, on the server — they are never sent to the browser.
"""
from __future__ import annotations

import os
from dataclasses import dataclass, field

try:
    from dotenv import load_dotenv

    load_dotenv()
except Exception:  # pragma: no cover - dotenv is optional
    pass


def _origins() -> list[str]:
    raw = os.getenv(
        "EMOSENSE_ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    )
    return [o.strip() for o in raw.split(",") if o.strip()]


@dataclass
class Settings:
    provider: str = field(default_factory=lambda: os.getenv("EMOSENSE_PROVIDER", "local").lower())
    allowed_origins: list[str] = field(default_factory=_origins)

    openai_api_key: str | None = field(default_factory=lambda: os.getenv("OPENAI_API_KEY"))
    openai_base_url: str = field(
        default_factory=lambda: os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1")
    )
    openai_model: str = field(default_factory=lambda: os.getenv("OPENAI_MODEL", "gpt-4o-mini"))

    anthropic_api_key: str | None = field(default_factory=lambda: os.getenv("ANTHROPIC_API_KEY"))
    anthropic_model: str = field(
        default_factory=lambda: os.getenv("ANTHROPIC_MODEL", "claude-haiku-5-5")
    )

    def llm_configured(self) -> bool:
        """True only when the selected provider actually has a usable key."""
        if self.provider == "openai":
            return bool(self.openai_api_key)
        if self.provider == "anthropic":
            return bool(self.anthropic_api_key)
        return False


settings = Settings()
