from __future__ import annotations

import json

from pydantic import ValidationError

from src.schemas.chat import HistoryItem


def parse_history_json(history: str) -> list[HistoryItem]:
    """Parse a JSON-encoded chat history form field."""
    try:
        value = json.loads(history or "[]")
    except json.JSONDecodeError as exc:
        raise ValueError("History must be valid JSON") from exc

    if not isinstance(value, list):
        raise ValueError("History must be a JSON list")

    try:
        return [HistoryItem.model_validate(item) for item in value]
    except ValidationError as exc:
        raise ValueError("History contains invalid items") from exc
