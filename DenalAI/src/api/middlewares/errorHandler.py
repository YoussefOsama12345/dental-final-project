from fastapi import Request, FastAPI
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
import traceback

class ErrorHandlerMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        try:
            return await call_next(request)
        except Exception as e:
            print(f"Unhandled Error: {e}")
            traceback.print_exc()
            return JSONResponse(
                status_code=500,
                content={"detail": "Internal Server Error", "message": str(e)}
            )

def setup_error_handler(app: FastAPI):
    app.add_middleware(ErrorHandlerMiddleware)
