# apps/patient/services.py
import logging
import requests
from pathlib import Path
from django.conf import settings

logger = logging.getLogger(__name__)


def get_ai_prediction(image_file):
    """
    Send image to AI model for prediction.
    Accepts either a file-like object (UploadedFile) or a path (str/Path).
    """
    ai_url = getattr(settings, "AI_MODEL_URL", "http://127.0.0.1:9000/api/v1/predict")

    if isinstance(image_file, (str, Path)):
        path = Path(image_file)
        if not path.exists():
            return {"error": f"File not found: {path}"}
        with open(path, "rb") as f:
            content = f.read()
        filename = path.name
        content_type = "image/jpeg"
        if path.suffix.lower() in (".png",):
            content_type = "image/png"
    else:
        image_file.seek(0)
        content = image_file.read()
        filename = image_file.name
        content_type = image_file.content_type or "image/jpeg"

    files = {"file": (filename, content, content_type)}

    try:
        response = requests.post(ai_url, files=files, timeout=30)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        logger.warning("AI model request failed: %s (URL: %s)", e, ai_url)
        return {"error": str(e)}