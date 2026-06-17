from __future__ import annotations

from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # --- Required ---
    gemini_api_key: str = Field(..., min_length=1)

    # --- App ---
    app_env: str = "development"
    log_level: str = "INFO"
    app_name: str = "Dental Health Chatbot"
    app_version: str = "1.0.0"
    allowed_origins: list[str] = ["*"]

    # --- Gemini Model ---
    gemini_model_name: str = "gemini-2.5-flash"
    gemini_temperature: float = 0.7
    gemini_top_p: float = 0.9
    gemini_top_k: int = 40
    gemini_max_output_tokens: int = 1024
    gemini_request_timeout_seconds: float = 30.0
    audio_upload_max_bytes: int = 20 * 1024 * 1024

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )


@lru_cache
def get_settings() -> Settings:
    """Return a cached singleton of Settings."""
    return Settings()
