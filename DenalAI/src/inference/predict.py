import os
import numpy as np
import tensorflow as tf
from PIL import Image
from src.config.settings import Settings
from src.model.model_loader import ModelLoader


class Predictor:
    def __init__(self):
        self.settings = Settings.get_instance()
        self.model = ModelLoader.load_model()
        self.class_names = self._resolve_class_names()

    def _resolve_class_names(self):
        """Derive class names in the EXACT order the model was trained on.

        Keras' image_dataset_from_directory assigns label indices based on the
        alphabetically sorted subfolder names of the training directory. We must
        mirror that ordering here, otherwise the predicted index maps to the
        wrong class name (one disease reported as another).
        """
        train_dir = self.settings.TRAIN_DIR
        if os.path.isdir(train_dir):
            class_names = sorted(
                entry
                for entry in os.listdir(train_dir)
                if os.path.isdir(os.path.join(train_dir, entry))
            )
            if class_names:
                return class_names

        # Fallback (e.g. training data not mounted at inference time): use the
        # configured class keys, sorted to match Keras' default behavior.
        return sorted(self.settings.DATASET_CLASSES.keys())

    def preprocess_image(self, image_file):
        """Resize the image to the model input size.

        IMPORTANT: We intentionally do NOT normalize pixels here. The
        ResNet50V2 `preprocess_input` step is baked into the model graph, so the
        model expects raw [0, 255] RGB pixels. This guarantees that training and
        inference share the exact same preprocessing and avoids the previous
        mismatch that caused unreliable / swapped predictions.
        """
        try:
            image = Image.open(image_file).convert("RGB")
            image = image.resize(
                (self.settings.IMAGE_WIDTH, self.settings.IMAGE_HEIGHT)
            )
            image_array = tf.keras.preprocessing.image.img_to_array(image)
            image_array = np.expand_dims(image_array, axis=0)

            return image_array

        except Exception as e:
            print(f"Error in preprocessing: {e}")
            raise e

    def predict(self, image_file):
        processed_image = self.preprocess_image(image_file)

        predictions = self.model.predict(processed_image)
        probs = predictions[0]

        # Guard against a class-name / model-output mismatch. If these ever
        # diverge, the index-to-label mapping would silently report the wrong
        # disease, so fail loudly instead.
        if len(self.class_names) != len(probs):
            raise ValueError(
                f"Class count mismatch: model outputs {len(probs)} classes but "
                f"{len(self.class_names)} class names were resolved "
                f"({self.class_names}). Ensure the training data classes match "
                f"the loaded model."
            )

        predicted_index = int(np.argmax(probs))
        confidence = float(probs[predicted_index])
        predicted_class = self.class_names[predicted_index]

        return {
            "class": predicted_class,
            "confidence": confidence,
            "all_probabilities": {
                class_name: float(prob)
                for class_name, prob in zip(self.class_names, probs)
            },
        }
