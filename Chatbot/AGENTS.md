# AGENTS.md — Dental Health Chatbot

This file provides instructions for agentic coding agents (e.g., Claude Code, Copilot, Cursor)
working in this repository. Follow all conventions here when reading, writing, or modifying code.

---

## Project Overview

A **dental platform backend API** built with **Python + FastAPI** and powered by **Google Gemini**.
The platform exposes two AI-powered chatbots:

1. **Dental Health Chatbot** — answers text-based dental/oral health questions only, strictly
   refusing non-dental topics.
2. **Customer Support Chatbot** — handles platform-related questions (appointments, doctors,
   billing, app usage), and redirects medical/dental health questions to the dental chatbot.

**Tech Stack:**
- Runtime: Python 3.13 (use `py -3.13` on Windows multi-Python environments)
- Web Framework: FastAPI
- AI Provider: Google Gemini (`google-genai` — new SDK, NOT the deprecated `google-generativeai`)
- Data Validation: Pydantic v2 + pydantic-settings
- Server: Uvicorn (ASGI)
- Linter/Formatter: Ruff
- Type Checker: mypy
- Testing: pytest + pytest-asyncio

---

## Environment Setup

```bash
# Create and activate virtual environment
python -m venv .venv
.venv\Scripts\activate        # Windows
source .venv/bin/activate     # Linux/macOS

# Install production dependencies
pip install -r requirements.txt

# Install development dependencies
pip install -r requirements-dev.txt

# Copy and fill in environment variables
cp .env.example .env
# Then add your GEMINI_API_KEY to .env
```

**Required `.env` variables:**
```
# Required
GEMINI_API_KEY=your_google_gemini_api_key_here

# App
APP_ENV=development
LOG_LEVEL=INFO

# Gemini Model Configuration
GEMINI_MODEL_NAME=gemini-2.5-flash
GEMINI_TEMPERATURE=0.7
GEMINI_TOP_P=0.9
GEMINI_TOP_K=40
GEMINI_MAX_OUTPUT_TOKENS=1024
```

Get a free Gemini API key at: https://aistudio.google.com/app/apikey

> **Important:** `.env` is NOT tracked by git. Never commit it. Only `.env.example` is committed.

---

## Build & Run Commands

```bash
# Run development server with hot reload (Windows multi-Python)
py -3.13 -m uvicorn src.main:app --reload --host 0.0.0.0 --port 8000

# Run production server
py -3.13 -m uvicorn src.main:app --host 0.0.0.0 --port 8000 --workers 4

# Docker (build and start)
docker compose up --build

# Docker (detached)
docker compose up -d --build

# Docker (stop)
docker compose down
```

---

## Lint, Format & Type Check Commands

```bash
# Format all code (must pass before committing)
ruff format .

# Lint all code
ruff check .

# Lint and auto-fix safe issues
ruff check . --fix

# Type check
mypy src/

# Run all checks together (recommended before PR)
ruff format . && ruff check . && mypy src/
```

---

## Test Commands

```bash
# Run all tests (Windows multi-Python)
py -3.13 -m pytest tests/ -v --asyncio-mode=auto

# Run all tests with verbose output
py -3.13 -m pytest tests/ -v

# Run a single test file
py -3.13 -m pytest tests/test_chat.py -v

# Run a single specific test function
py -3.13 -m pytest tests/test_chat.py::TestChatEndpoint::test_valid_dental_question_returns_200 -v

# Run tests matching a keyword
py -3.13 -m pytest -k "dental" -v

# Run with coverage report
py -3.13 -m pytest --cov=src --cov-report=term-missing

# Run async tests (pytest-asyncio required)
py -3.13 -m pytest --asyncio-mode=auto
```

---

## Project Structure

```
chatbot/
├── src/
│   ├── __init__.py
│   ├── main.py                          # FastAPI app factory, router registration, lifespan
│   ├── config/
│   │   ├── __init__.py
│   │   └── settings.py                  # Pydantic-settings, env var loading, cached singleton
│   ├── prompts/                         # All system prompts live here
│   │   ├── __init__.py
│   │   ├── dental_prompt.py             # DENTAL_SYSTEM_PROMPT — dental health chatbot
│   │   └── support_prompt.py            # CUSTOMER_SUPPORT_PROMPT — platform support chatbot
│   ├── controllers/
│   │   ├── __init__.py
│   │   ├── chat_controller.py           # Dental chatbot text/audio handlers → ChatService
│   │   └── support_controller.py        # Support chatbot text/audio handlers → SupportService
│   ├── middlewares/
│   │   ├── __init__.py
│   │   ├── logging_middleware.py        # Logs every request/response with timing
│   │   └── error_handler.py            # Maps exceptions → structured ErrorResponse JSON
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── chat_router.py              # POST /api/v1/chat, POST /api/v1/chat/audio
│   │   └── support_router.py           # POST /api/v1/support, POST /api/v1/support/audio
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── chat.py                     # ChatRequest, ChatResponse, VoiceChatResponse, HistoryItem
│   │   └── error.py                    # ErrorResponse
│   ├── services/
│   │   ├── __init__.py
│   │   ├── gemini_client.py            # get_client(), get_dental_config(), get_support_config(), _build_config()
│   │   ├── chat_service.py             # ChatService — dental health business logic
│   │   ├── support_service.py          # SupportService — platform support business logic
│   │   └── transcription_service.py    # TranscriptionService — Gemini audio-to-text handling
│   └── utils/
│       ├── __init__.py
│       ├── logger.py                   # get_logger() factory
│       ├── history.py                  # parse_history_json() for multipart history fields
│       └── exceptions.py              # GeminiAPIError, EmptyMessageError, OffTopicError
├── tests/
│   ├── __init__.py
│   ├── conftest.py                      # Fixtures: TestClient, mock_chat_service,
│   │                                    #   mock_support_service, mock_gemini_client
│   ├── test_chat.py                     # Integration tests for POST /api/v1/chat
│   ├── test_chat_service.py             # Unit tests for ChatService
│   ├── test_prompts.py                  # Unit tests for dental system prompt
│   └── test_support.py                  # Integration + unit tests for POST /api/v1/support
├── docs/
│   ├── README.md                        # Docs index
│   ├── getting-started.md               # Local setup guide
│   ├── configuration.md                 # All env vars documented
│   ├── architecture.md                  # Layered architecture overview
│   ├── api-reference.md                 # All endpoints with request/response examples
│   ├── testing.md                       # How to run tests and quality checks
│   ├── deployment.md                    # Uvicorn + Docker deployment guide
│   ├── security.md                      # Secrets, CORS, rate limiting guidance
│   └── troubleshooting.md               # Common errors and fixes
├── requirements.txt                     # Pinned production dependencies
├── requirements-dev.txt                 # Pinned dev dependencies
├── pyproject.toml                       # Ruff + mypy + pytest configuration
├── DockerFile                           # Multi-stage Docker build (builder + runtime)
├── docker-compose.yml                   # App service with env injection and healthcheck
├── .env                                 # Local secrets — NEVER commit this file (not tracked by git)
├── .env.example                         # Template for .env — always keep updated
├── .dockerignore                        # Files excluded from Docker image
└── AGENTS.md                            # This file
```

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/v1/chat` | Send a dental health message, receive AI response |
| `POST` | `/api/v1/chat/audio` | Upload a dental health voice message, transcribe it, receive AI response |
| `POST` | `/api/v1/support` | Send a platform support message, receive AI response |
| `POST` | `/api/v1/support/audio` | Upload a platform support voice message, transcribe it, receive AI response |
| `GET`  | `/health` | Health check — returns `{"status": "ok"}` |
| `GET`  | `/docs` | Swagger UI (auto-generated) |
| `GET`  | `/redoc` | ReDoc UI (auto-generated) |

**Request body (both endpoints share the same schema):**
```json
{
  "message": "What causes yellow teeth?",
  "history": []
}
```

**Success response (`200`):**
```json
{
  "reply": "Tooth discoloration can be caused by...",
  "history": [
    {"role": "user", "content": "What causes yellow teeth?"},
    {"role": "model", "content": "Tooth discoloration can be caused by..."}
  ]
}
```

**Error responses:**
- `422`: Invalid payload (empty/missing message, message > 2000 chars, invalid history role)
- `502`: Gemini API unavailable (network error, quota exceeded, invalid API key)
- `500`: Unexpected internal server error

---

## Code Style Guidelines

### Imports
- Order: **stdlib → third-party → local**, each group separated by a blank line
- Use `from __future__ import annotations` at the top of every file
- Never use wildcard imports (`from module import *`)

```python
from __future__ import annotations

import os
from typing import AsyncGenerator

from fastapi import HTTPException, status
from pydantic import BaseModel

from src.services.chat_service import ChatService
from src.utils.logger import get_logger
```

### Formatting
- Line length: **88 characters** (Black-compatible, enforced by Ruff)
- Use double quotes for strings
- Always add trailing commas in multi-line collections
- Use Ruff for all formatting — do not manually format

### Type Annotations
- All functions and methods **must** have full type annotations (parameters + return type)
- Use `pydantic.BaseModel` for all request/response schemas
- Prefer `X | None` over `Optional[X]` (Python 3.10+)
- Never use `Any` unless absolutely unavoidable

### Naming Conventions
| Construct         | Convention          | Example                       |
|-------------------|---------------------|-------------------------------|
| Functions/methods | `snake_case`        | `get_chat_response()`         |
| Variables         | `snake_case`        | `user_message`                |
| Classes           | `PascalCase`        | `ChatService`                 |
| Constants         | `UPPER_SNAKE_CASE`  | `MAX_HISTORY_LENGTH = 20`     |
| Files/modules     | `snake_case`        | `chat_service.py`             |
| Pydantic models   | `PascalCase`        | `ChatRequest`, `ChatResponse` |

### Async
- All FastAPI route handlers **must** be `async def`
- All Gemini API calls **must** be awaited using the `google-genai` async API (`client.aio.chats`)
- Never use blocking I/O inside async functions
- Do NOT use `run_in_executor` — the new `google-genai` SDK has native async support

---

## Error Handling

- **Routes/Controllers:** raise `fastapi.HTTPException` with appropriate HTTP status codes
- **Services:** raise custom exceptions from `src/utils/exceptions.py`
- **Never swallow exceptions silently** — always log before re-raising
- Catch specific exception types — never use bare `except:`

```python
# Good
try:
    response = await gemini_client.chat(message)
except GeminiAPIError as e:
    logger.error("Gemini API call failed: %s", e)
    raise HTTPException(status_code=502, detail="AI service unavailable")

# Bad — never do this
try:
    response = await gemini_client.chat(message)
except Exception:
    pass
```

---

## Gemini Integration Rules

- Always initialize Gemini with the correct **system prompt** — never skip it
- Pass the **full conversation history** on every request to maintain context
- The dental system prompt must restrict the model to dental/oral health topics only
- The support system prompt must restrict the model to platform-related topics only
- Store all system prompts in `src/prompts/` — `dental_prompt.py` and `support_prompt.py`
- Use `get_client()` to obtain the shared Gemini client (cached singleton via `@lru_cache`)
- Use `get_dental_config()` for the dental chatbot, `get_support_config()` for support chatbot
- Never hardcode the `GEMINI_API_KEY` — always read from environment via `get_settings()`
- Use `client.aio.chats.create(...)` + `await chat.send_message(...)` for async API calls
- History must be passed as `list[types.Content]` objects, not raw dicts

**Gemini client pattern:**
```python
from google import genai
from google.genai import types
from src.services.gemini_client import get_client, get_dental_config

client = get_client()
chat = client.aio.chats.create(
    model=settings.gemini_model_name,
    config=get_dental_config(),
    history=[
        types.Content(role="user", parts=[types.Part(text="...")])
    ],
)
response = await chat.send_message(message)
reply = response.text
```

---

## SDK Migration Notes (Critical)

- `google-generativeai` is **fully deprecated** — do NOT use it
- The correct package is `google-genai` (installed: `google-genai==1.64.0`)
- The old `genai.configure(api_key=...)` pattern is replaced by `genai.Client(api_key=...)`
- The old `model.start_chat(history=...)` + `chat.send_message(...)` is replaced by
  `client.aio.chats.create(model=..., config=..., history=...)` + `await chat.send_message(...)`
- History format changed: use `types.Content` objects, not plain dicts

---

## Confirmed Working Models (as of 2026-02)

| Model | Status |
|---|---|
| `gemini-2.5-flash` | **Working** — default, recommended |
| `gemini-2.5-pro` | Available (paid tier) |
| `gemini-2.0-flash-lite` | Available |
| `gemini-2.5-flash-lite` | Available |
| `gemini-2.0-flash` | Free tier quota may be exhausted |
| `gemini-2.0-pro` | Does NOT exist (returns 404) |

**Free tier rate limit:** 5 requests per minute per model. Rapid sequential calls will hit
`429 RESOURCE_EXHAUSTED`. The API returns a `retryDelay` indicating when to retry.
The service correctly surfaces this as a `502` with `"The AI service is temporarily unavailable"`.

---

## Dependency Management

- Pin **all** dependency versions in `requirements.txt`
- Keep dev-only tools in `requirements-dev.txt`
- Do not use `*` or unpinned versions in any requirements file

---

## Git Conventions

Use **Conventional Commits** format:

```
feat: add Gemini chat service with dental system prompt
fix: handle empty message input in chat controller
chore: add ruff and mypy to requirements-dev.txt
refactor: extract prompt constants to prompts.py
test: add unit tests for off-topic refusal behavior
docs: update AGENTS.md with full project structure
```

- Never commit `.env` or any file containing secrets (`.env` is already gitignored and removed from remote)
- Always run lint + type check before committing
- Update `AGENTS.md` after every significant structural change
- Create a git commit after every feature, fix, refactor, test, or chore


## Important Note

i want from you after any feature add please or fix or add docs or test to make commit and push to github please and i want from you after add any feature update this file please and ensure that you does not remove or summarize important title and his text please
