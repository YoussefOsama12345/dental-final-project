from __future__ import annotations

from fastapi import APIRouter, File, Form, UploadFile

from src.controllers.chat_controller import chat, chat_audio
from src.schemas.chat import ChatRequest, ChatResponse, VoiceChatResponse
from src.schemas.error import ErrorResponse

router = APIRouter(
    prefix="/chat",
    tags=["Chat"],
)


@router.post(
    "",
    response_model=ChatResponse,
    summary="Send a dental health message",
    description=(
        "Send a dental health question and receive an AI-powered response. "
        "Optionally include conversation history to maintain context across turns."
    ),
    responses={
        200: {"description": "Successful dental health response", "model": ChatResponse},
        422: {"description": "Message validation error", "model": ErrorResponse},
        502: {"description": "AI service unavailable", "model": ErrorResponse},
        500: {"description": "Internal server error", "model": ErrorResponse},
    },
)
async def chat_endpoint(request: ChatRequest) -> ChatResponse:
    """POST /api/v1/chat — receive a dental health response from Gemini."""
    return await chat(request)


@router.post(
    "/audio",
    response_model=VoiceChatResponse,
    summary="Send a dental health voice message",
    description="Upload an audio message, transcribe it, and receive a dental response.",
    responses={
        200: {
            "description": "Successful dental health response",
            "model": VoiceChatResponse,
        },
        422: {"description": "Message validation error", "model": ErrorResponse},
        502: {"description": "AI service unavailable", "model": ErrorResponse},
        500: {"description": "Internal server error", "model": ErrorResponse},
    },
)
async def chat_audio_endpoint(
    file: UploadFile = File(...),
    history: str = Form("[]"),
) -> VoiceChatResponse:
    """POST /api/v1/chat/audio — transcribe audio and receive a dental response."""
    return await chat_audio(file=file, history=history)
