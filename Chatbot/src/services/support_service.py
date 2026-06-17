from __future__ import annotations

import asyncio

from google.genai import types

from src.config.settings import get_settings
from src.schemas.chat import ChatResponse, HistoryItem
from src.services.gemini_client import get_client, get_support_config
from src.utils.exceptions import EmptyMessageError, GeminiAPIError
from src.utils.logger import get_logger

logger = get_logger(__name__)

MAX_HISTORY_LENGTH: int = 20


class SupportService:
    """
    Service for handling customer support chat interactions.

    Handles DentAI mobile app support questions such as:
    - Appointment booking, cancellation, and session joining
    - Finding doctors and specialists in the patient app
    - Dental image scanning feature usage
    - Account, payment, profile, and doctor workflow support
    """

    def _validate_message(self, message: str) -> None:
        """Raise EmptyMessageError if the message is empty or whitespace."""
        if not message or not message.strip():
            raise EmptyMessageError("Message must not be empty or whitespace only")

    def _build_gemini_history(
        self,
        history: list[HistoryItem],
    ) -> list[types.Content]:
        """Convert HistoryItem list into Gemini types.Content format."""
        return [
            types.Content(
                role=item.role,
                parts=[types.Part(text=item.content)],
            )
            for item in history[-MAX_HISTORY_LENGTH:]
        ]

    def _trim_history(self, history: list[HistoryItem]) -> list[HistoryItem]:
        """Keep only the most recent MAX_HISTORY_LENGTH turns."""
        return history[-MAX_HISTORY_LENGTH:]

    async def get_response(
        self,
        message: str,
        history: list[HistoryItem],
    ) -> ChatResponse:
        """
        Send a customer support message to Gemini and return the response.

        Args:
            message: The user's platform support question.
            history: Prior conversation turns for context.

        Returns:
            ChatResponse containing the support reply and updated history.

        Raises:
            EmptyMessageError: If the message is empty.
            GeminiAPIError: If the Gemini API call fails.
        """
        self._validate_message(message)

        settings = get_settings()
        gemini_history = self._build_gemini_history(history)

        logger.info(
            "Sending support message to Gemini | history_turns=%d | message_length=%d",
            len(history),
            len(message),
        )

        try:
            client = get_client()

            # Use async chat session from the new google-genai SDK
            chat = client.aio.chats.create(
                model=settings.gemini_model_name,
                config=get_support_config(),
                history=gemini_history,
            )

            async with asyncio.timeout(settings.gemini_request_timeout_seconds):
                response = await chat.send_message(message)
            reply_text: str = response.text.strip()

            logger.info(
                "Gemini support response received | reply_length=%d", len(reply_text)
            )

        except TimeoutError as exc:
            logger.error("Gemini support API request timed out")
            raise GeminiAPIError("Gemini API request timed out") from exc

        except Exception as exc:
            logger.error("Gemini support API call failed: %s", exc)
            raise GeminiAPIError(f"Gemini API call failed: {exc}") from exc

        updated_history = self._trim_history(
            history
            + [
                HistoryItem(role="user", content=message),
                HistoryItem(role="model", content=reply_text),
            ]
        )

        return ChatResponse(reply=reply_text, history=updated_history)
