from fastapi import APIRouter, File, UploadFile, HTTPException
from src.api.services.predict_service import PredictService
from src.api.schemas.predict import PredictionResponse

class PredictController:
    def __init__(self):
        self.service = PredictService()

    async def predict(self, file: UploadFile = File(...)) -> PredictionResponse:
        if not file.content_type.startswith("image/"):
            raise HTTPException(status_code=400, detail="File must be an image.")
        
        try:
            return await self.service.predict_image(file.file)
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))
