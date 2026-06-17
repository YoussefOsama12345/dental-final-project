from fastapi import APIRouter, File, UploadFile, Request
from src.api.controllers.predict_controller import PredictController
from src.api.schemas.predict import PredictionResponse
from slowapi import Limiter
from slowapi.util import get_remote_address
from src.api.config.settings import APISettings

router = APIRouter()
controller = PredictController()
limiter = Limiter(key_func=get_remote_address)
settings = APISettings.get_instance()

@router.post("/predict", response_model=PredictionResponse)
@limiter.limit(settings.PREDICT_RATE_LIMIT)
async def predict_image(request: Request, file: UploadFile = File(...)):
    return await controller.predict(file)
