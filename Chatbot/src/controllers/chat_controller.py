from __future__ import annotations

from fastapi import HTTPException, UploadFile, status

from src.schemas.chat import ChatRequest, ChatResponse, VoiceChatResponse
from src.services.chat_service import ChatService
from src.services.transcription_service import TranscriptionService
from src.utils.exceptions import EmptyMessageError, GeminiAPIError
from src.utils.history import parse_history_json
from src.utils.logger import get_logger

logger = get_logger(__name__)

_chat_service = ChatService()
_transcription_service = TranscriptionService()


async def chat(request: ChatRequest) -> ChatResponse:
    """
    Handle a dental health chat request.

    Delegates to ChatService for business logic and maps service-level
    exceptions to appropriate HTTP responses.

    Args:
        request: Validated ChatRequest containing message and history.

    Returns:
        ChatResponse with the assistant reply and updated history.

    Raises:
        HTTPException 422: If the message is empty.
        HTTPException 502: If the Gemini API is unavailable.
        HTTPException 500: For any unexpected errors.
    """
    logger.info(
        "Chat request received | message_length=%d | history_turns=%d",
        len(request.message),
        len(request.history),
    )

    try:
        response = await _chat_service.get_response(
            message=request.message,
            history=request.history,
        )
        logger.info("Chat response sent | reply_length=%d", len(response.reply))
        return response

    except EmptyMessageError as exc:
        logger.warning("Empty message rejected: %s", exc.message)
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=exc.message,
        ) from exc

    except GeminiAPIError as exc:
        logger.error("Gemini API error: %s", exc.message)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The AI service is temporarily unavailable. Please try again.",
        ) from exc

    except Exception as exc:
        logger.exception("Unexpected error in chat controller: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred. Please try again later.",
        ) from exc


async def chat_audio(file: UploadFile, history: str) -> VoiceChatResponse:
    """Handle an audio dental health chat request."""
    try:
        parsed_history = parse_history_json(history)
        transcript = await _transcription_service.transcribe(file)
        response = await _chat_service.get_response(
            message=transcript,
            history=parsed_history,
        )
        return VoiceChatResponse(
            transcript=transcript,
            reply=response.reply,
            history=response.history,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc

    except EmptyMessageError as exc:
        logger.warning("Audio chat message rejected: %s", exc.message)
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=exc.message,
        ) from exc

    except GeminiAPIError as exc:
        logger.error("Gemini audio chat API error: %s", exc.message)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The AI service is temporarily unavailable. Please try again.",
        ) from exc

    except Exception as exc:
        logger.exception("Unexpected error in audio chat controller: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred. Please try again later.",
        ) from exc
