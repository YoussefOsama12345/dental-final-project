from __future__ import annotations

import asyncio
from mimetypes import guess_type

from fastapi import UploadFile
from google.genai import types

from src.config.settings import get_settings
from src.services.gemini_client import get_client
from src.utils.exceptions import EmptyMessageError, GeminiAPIError
from src.utils.logger import get_logger

logger = get_logger(__name__)

AUDIO_MIME_ALIASES = {
    "audio/m4a": "audio/mp4",
    "audio/x-m4a": "audio/mp4",
}


class TranscriptionService:
    """Service for converting uploaded audio messages into text."""

    def _get_mime_type(self, file: UploadFile) -> str:
        mime_type = file.content_type or guess_type(file.filename or "")[0]
        if not mime_type:
            return "audio/mp4"
        return AUDIO_MIME_ALIASES.get(mime_type, mime_type)

    async def transcribe(self, file: UploadFile) -> str:
        settings = get_settings()
        audio_bytes = await file.read()

        if not audio_bytes:
            raise EmptyMessageError("Audio file must not be empty")

        if len(audio_bytes) > settings.audio_upload_max_bytes:
            raise EmptyMessageError("Audio file is too large")

        mime_type = self._get_mime_type(file)
        logger.info(
            "Transcribing audio message | filename=%s | mime_type=%s | size=%d",
            file.filename,
            mime_type,
            len(audio_bytes),
        )

        try:
            client = get_client()
            async with asyncio.timeout(settings.gemini_request_timeout_seconds):
                response = await client.aio.models.generate_content(
                    model=settings.gemini_model_name,
                    contents=[
                        (
                            "Transcribe this audio message exactly. Return only the "
                            "spoken text, with no labels or extra explanation."
                        ),
                        types.Part.from_bytes(
                            data=audio_bytes,
                            mime_type=mime_type,
                        ),
                    ],
                    config=types.GenerateContentConfig(
                        temperature=0.0,
                        max_output_tokens=512,
                    ),
                )
            transcript = (response.text or "").strip()
        except TimeoutError as exc:
            logger.error("Gemini audio transcription request timed out")
            raise GeminiAPIError("Gemini audio transcription request timed out") from exc
        except Exception as exc:
            logger.error("Gemini audio transcription failed: %s", exc)
            raise GeminiAPIError(f"Gemini audio transcription failed: {exc}") from exc

        if not transcript:
            raise EmptyMessageError("Could not detect speech in the audio message")

        logger.info("Audio transcription received | transcript_length=%d", len(transcript))
        return transcript
