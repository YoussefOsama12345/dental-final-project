from __future__ import annotations

from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.config.settings import get_settings
from src.middlewares.error_handler import register_exception_handlers
from src.middlewares.logging_middleware import LoggingMiddleware
from src.routes.chat_router import router as chat_router
from src.routes.support_router import router as support_router
from src.utils.logger import get_logger

logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """
    Application lifespan context manager.

    Runs startup logic before the app begins serving requests,
    and teardown logic when the app shuts down.
    """
    settings = get_settings()
    logger.info(
        "Starting %s v%s in '%s' mode",
        settings.app_name,
        settings.app_version,
        settings.app_env,
    )
    yield
    logger.info("Shutting down %s", settings.app_name)


def create_app() -> FastAPI:
    """
    Application factory — construct and configure the FastAPI app.

    Returns:
        A fully configured FastAPI application instance.
    """
    settings = get_settings()

    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description=(
            "A dental health chatbot powered by Google Gemini. "
            "Ask any questions about teeth, gums, oral hygiene, and dental treatments."
        ),
        lifespan=lifespan,
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
    )

    # --- Middleware ---
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.add_middleware(LoggingMiddleware)

    # --- Exception Handlers ---
    register_exception_handlers(app)

    # --- Routers ---
    app.include_router(chat_router, prefix="/api/v1")
    app.include_router(support_router, prefix="/api/v1")

    # --- Health Check ---
    @app.get(
        "/",
        tags=["Health"],
        summary="Service info",
        description="Returns basic service status and available endpoints.",
    )
    async def service_info() -> dict[str, object]:
        return {
            "status": "ok",
            "service": settings.app_name,
            "version": settings.app_version,
            "endpoints": {
                "health": "/health",
                "docs": "/docs",
                "chat": "/api/v1/chat",
                "chat_audio": "/api/v1/chat/audio",
                "support": "/api/v1/support",
                "support_audio": "/api/v1/support/audio",
            },
        }

    @app.get(
        "/health",
        tags=["Health"],
        summary="Health check",
        description="Returns 200 OK if the service is running.",
    )
    async def health_check() -> dict[str, str]:
        return {"status": "ok", "service": settings.app_name}

    return app


app: FastAPI = create_app()
