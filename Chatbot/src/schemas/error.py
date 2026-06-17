from __future__ import annotations

from pydantic import BaseModel, Field


class ErrorResponse(BaseModel):
    """Standard error response shape returned for all error HTTP responses."""

    detail: str = Field(..., description="Human-readable error message")
    code: int = Field(..., description="HTTP status code")
    error_type: str = Field(..., description="Machine-readable error category")

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "detail": "AI service is temporarily unavailable",
                    "code": 502,
                    "error_type": "GeminiAPIError",
                }
            ]
        }
    }
