from __future__ import annotations

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from src.utils.exceptions import EmptyMessageError, GeminiAPIError, OffTopicError
from src.utils.logger import get_logger

logger = get_logger(__name__)


def register_exception_handlers(app: FastAPI) -> None:
    """
    Register global exception handlers on the FastAPI application.

    Maps custom service-level exceptions to structured JSON HTTP responses
    using the ErrorResponse shape consistently.
    """

    @app.exception_handler(GeminiAPIError)
    async def handle_gemini_api_error(
        request: Request,
        exc: GeminiAPIError,
    ) -> JSONResponse:
        logger.error("GeminiAPIError: %s", exc.message)
        return JSONResponse(
            status_code=502,
            content={
                "detail": "The AI service is temporarily unavailable. Please try again.",
                "code": 502,
                "error_type": "GeminiAPIError",
            },
        )

    @app.exception_handler(EmptyMessageError)
    async def handle_empty_message_error(
        request: Request,
        exc: EmptyMessageError,
    ) -> JSONResponse:
        logger.warning("EmptyMessageError: %s", exc.message)
        return JSONResponse(
            status_code=422,
            content={
                "detail": exc.message,
                "code": 422,
                "error_type": "EmptyMessageError",
            },
        )

    @app.exception_handler(OffTopicError)
    async def handle_off_topic_error(
        request: Request,
        exc: OffTopicError,
    ) -> JSONResponse:
        logger.info("OffTopicError: %s", exc.message)
        return JSONResponse(
            status_code=200,
            content={
                "detail": exc.message,
                "code": 200,
                "error_type": "OffTopicError",
            },
        )

    @app.exception_handler(Exception)
    async def handle_unhandled_exception(
        request: Request,
        exc: Exception,
    ) -> JSONResponse:
        logger.exception("Unhandled exception on %s %s: %s", request.method, request.url.path, exc)
        return JSONResponse(
            status_code=500,
            content={
                "detail": "An unexpected error occurred. Please try again later.",
                "code": 500,
                "error_type": "InternalServerError",
            },
        )
