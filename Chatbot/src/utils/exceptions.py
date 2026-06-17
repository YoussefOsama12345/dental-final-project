from __future__ import annotations


class DentalChatbotError(Exception):
    """Base exception for all chatbot errors."""

    def __init__(self, message: str) -> None:
        super().__init__(message)
        self.message = message


class GeminiAPIError(DentalChatbotError):
    """Raised when the Gemini API call fails or returns an unexpected response."""


class OffTopicError(DentalChatbotError):
    """Raised when the user message is clearly outside dental/oral health topics."""


class EmptyMessageError(DentalChatbotError, ValueError):
    """Raised when the user sends an empty or whitespace-only message."""


class InvalidHistoryError(DentalChatbotError, ValueError):
    """Raised when the conversation history has an invalid format or role."""
