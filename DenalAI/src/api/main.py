from fastapi import FastAPI, Request
from src.api.routes import predict
from src.api.middlewares.cors import setup_cors
from src.api.middlewares.rateLimiter import setup_rate_limiter
from src.api.middlewares.errorHandler import setup_error_handler
from src.model.model_loader import ModelLoader
from src.api.config.settings import APISettings

api_settings = APISettings.get_instance()

app = FastAPI(
    title=api_settings.PROJECT_NAME,
    description=api_settings.DESCRIPTION,
    version=api_settings.VERSION
)

setup_cors(app)
setup_error_handler(app)
limiter = setup_rate_limiter(app)

app.include_router(predict.router, prefix=api_settings.API_PREFIX)

@app.on_event("startup")
async def startup_event():
    try:
        ModelLoader.load_model()
    except Exception as e:
        print(f"Warning: Could not load model on startup: {e}")

@app.get("/health")
async def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "src.api.main:app", 
        host=api_settings.HOST, 
        port=api_settings.PORT, 
        reload=api_settings.RELOAD
    )
