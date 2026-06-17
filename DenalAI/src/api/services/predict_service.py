from src.inference.predict import Predictor
from src.api.schemas.predict import PredictionResponse

class PredictService:
    def __init__(self):
        self.predictor = Predictor()

    async def predict_image(self, file) -> PredictionResponse:
        result = self.predictor.predict(file)
        return PredictionResponse(
            predicted_class=result["class"],
            confidence=result["confidence"],
            probabilities=result["all_probabilities"]
        )
