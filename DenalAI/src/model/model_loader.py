import os
import tensorflow as tf
from src.config.settings import Settings

class ModelLoader:
    _model = None

    @staticmethod
    def load_model(model_path=None):
        if ModelLoader._model is not None:
            return ModelLoader._model

        cfg = Settings.get_instance()
        path = model_path or cfg.DEFAULT_MODEL_PATH

        if not os.path.exists(path):
            raise FileNotFoundError(f"Model file not found at: {path}")

        try:
            print(f"Loading model from {path}...")
            ModelLoader._model = tf.keras.models.load_model(path)
            print("Model loaded successfully.")
            return ModelLoader._model
        except Exception as e:
            print(f"Error loading model: {e}")
            raise e
