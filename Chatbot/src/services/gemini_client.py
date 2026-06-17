from __future__ import annotations

from functools import lru_cache

from google import genai
from google.genai import types

from src.config.settings import get_settings
from src.prompts.dental_prompt import DENTAL_SYSTEM_PROMPT
from src.prompts.support_prompt import CUSTOMER_SUPPORT_PROMPT
from src.utils.logger import get_logger

logger = get_logger(__name__)


@lru_cache
def get_client() -> genai.Client:
    """
    Return a cached Gemini client instance configured with the API key.
    """
    settings = get_settings()
    client = genai.Client(api_key=settings.gemini_api_key)
    logger.info("Gemini client initialized")
    return client


def _build_config(system_prompt: str) -> types.GenerateContentConfig:
    """
    Build a GenerateContentConfig from environment settings + given system prompt.
    """
    settings = get_settings()
    return types.GenerateContentConfig(
        system_instruction=system_prompt,
        temperature=settings.gemini_temperature,
        top_p=settings.gemini_top_p,
        top_k=settings.gemini_top_k,
        max_output_tokens=settings.gemini_max_output_tokens,
    )


def get_dental_config() -> types.GenerateContentConfig:
    """Return a GenerateContentConfig for the dental health chatbot."""
    return _build_config(DENTAL_SYSTEM_PROMPT)


def get_support_config() -> types.GenerateContentConfig:
    """Return a GenerateContentConfig for the customer support chatbot."""
    return _build_config(CUSTOMER_SUPPORT_PROMPT)
