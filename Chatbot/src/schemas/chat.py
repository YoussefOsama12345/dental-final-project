from __future__ import annotations

from pydantic import BaseModel, Field, field_validator


class HistoryItem(BaseModel):
    """A single turn in the conversation history."""

    role: str = Field(
        ...,
        description="The speaker role: 'user' or 'model'",
        examples=["user", "model"],
    )
    content: str = Field(
        ...,
        description="The message content for this turn",
        min_length=1,
    )

    @field_validator("role")
    @classmethod
    def validate_role(cls, v: str) -> str:
        allowed = {"user", "model"}
        if v not in allowed:
            raise ValueError(f"role must be one of {allowed}, got '{v}'")
        return v


class ChatRequest(BaseModel):
    """Incoming chat request from the client."""

    message: str = Field(
        ...,
        description="The user's chat message",
        min_length=1,
        max_length=2000,
        examples=["What causes yellow teeth?", "How do I book an appointment?"],
    )
    history: list[HistoryItem] = Field(
        default_factory=list,
        description="Previous conversation turns for context",
        max_length=50,
    )

    @field_validator("message")
    @classmethod
    def strip_and_validate_message(cls, v: str) -> str:
        stripped = v.strip()
        if not stripped:
            raise ValueError("message must not be empty or whitespace only")
        return stripped


class ChatResponse(BaseModel):
    """Outgoing chat response sent back to the client."""

    reply: str = Field(
        ...,
        description="The chatbot's response",
    )
    history: list[HistoryItem] = Field(
        ...,
        description="Updated conversation history including the latest turn",
    )


class VoiceChatResponse(ChatResponse):
    """Outgoing chat response for audio messages."""

    transcript: str = Field(
        ...,
        description="Text transcribed from the uploaded audio message",
    )
