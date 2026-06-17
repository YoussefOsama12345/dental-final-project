from fastapi.middleware.cors import CORSMiddleware
from src.api.config.settings import APISettings

def setup_cors(app):
    settings = APISettings.get_instance()
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,  
        allow_credentials=settings.CORS_ALLOW_CREDENTIALS,
        allow_methods=settings.CORS_ALLOW_METHODS,
        allow_headers=settings.CORS_ALLOW_HEADERS,
    )
