from __future__ import annotations

import time

from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint

from src.utils.logger import get_logger

logger = get_logger(__name__)


class LoggingMiddleware(BaseHTTPMiddleware):
    """
    Middleware that logs every incoming request and its response.

    Logs: method, path, status code, and processing time in milliseconds.
    """

    async def dispatch(
        self,
        request: Request,
        call_next: RequestResponseEndpoint,
    ) -> Response:
        start_time = time.perf_counter()

        logger.info(
            "REQUEST  | %s %s | client=%s",
            request.method,
            request.url.path,
            request.client.host if request.client else "unknown",
        )

        try:
            response = await call_next(request)
        except Exception as exc:
            elapsed_ms = (time.perf_counter() - start_time) * 1000
            logger.error(
                "REQUEST FAILED | %s %s | %.2fms | error=%s",
                request.method,
                request.url.path,
                elapsed_ms,
                exc,
            )
            raise

        elapsed_ms = (time.perf_counter() - start_time) * 1000
        logger.info(
            "RESPONSE | %s %s | status=%d | %.2fms",
            request.method,
            request.url.path,
            response.status_code,
            elapsed_ms,
        )

        return response
