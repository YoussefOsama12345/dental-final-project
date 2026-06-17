from __future__ import annotations

from fastapi import APIRouter, File, Form, UploadFile

from src.controllers.support_controller import support, support_audio
from src.schemas.chat import ChatRequest, ChatResponse, VoiceChatResponse
from src.schemas.error import ErrorResponse

router = APIRouter(
    prefix="/support",
    tags=["Customer Support"],
)


@router.post(
    "",
    response_model=ChatResponse,
    summary="Send a customer support message",
    description=(
        "Send a DentAI mobile app support question and receive an AI-powered "
        "support response grounded in the real patient and doctor app flows. "
        "Use this for appointments, doctors, payments, AI scans, accounts, "
        "profile settings, or general app usage. For dental health questions, "
        "use /api/v1/chat."
    ),
    responses={
        200: {"description": "Successful support response", "model": ChatResponse},
        422: {"description": "Message validation error", "model": ErrorResponse},
        502: {"description": "AI service unavailable", "model": ErrorResponse},
        500: {"description": "Internal server error", "model": ErrorResponse},
    },
)
async def support_endpoint(request: ChatRequest) -> ChatResponse:
    """POST /api/v1/support — receive a DentAI app support response."""
    return await support(request)


@router.post(
    "/audio",
    response_model=VoiceChatResponse,
    summary="Send a customer support voice message",
    description="Upload an audio message, transcribe it, and receive a support response.",
    responses={
        200: {
            "description": "Successful support response",
            "model": VoiceChatResponse,
        },
        422: {"description": "Message validation error", "model": ErrorResponse},
        502: {"description": "AI service unavailable", "model": ErrorResponse},
        500: {"description": "Internal server error", "model": ErrorResponse},
    },
)
async def support_audio_endpoint(
    file: UploadFile = File(...),
    history: str = Form("[]"),
) -> VoiceChatResponse:
    """POST /api/v1/support/audio — transcribe audio and receive a support response."""
    return await support_audio(file=file, history=history)
