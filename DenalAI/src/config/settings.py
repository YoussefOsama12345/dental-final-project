import os
from pathlib import Path


class Settings:
    _instance = None

    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super(Settings, cls).__new__(cls)
            cls._instance._initialize(*args, **kwargs)
        return cls._instance

    def _initialize(
        self,
        image_width=256,
        image_height=256,
        batch_size=64,
        epochs=30,
        learning_rate=0.001,
        base_model_trainable=False,
        fine_tune_at=150,
        num_classes=6,
        use_augmentation=True,
        seed=42,
        # --- Two-phase fine-tuning ---
        use_fine_tuning=True,
        fine_tune_epochs=15,
        fine_tune_learning_rate=1e-5,
        # --- Class imbalance ---
        use_class_weights=True,
    ):
        self.BASE_DIR = Path(__file__).resolve().parent.parent.parent

        self.DATA_DIR = os.path.join(self.BASE_DIR, "data")
        self.RAW_DATA_DIR = os.path.join(self.DATA_DIR, "raw")
        self.PROCESSED_DATA_DIR = os.path.join(self.DATA_DIR, "processed")

        self.TRAIN_DIR = os.path.join(self.PROCESSED_DATA_DIR, "train")
        self.VAL_DIR = os.path.join(self.PROCESSED_DATA_DIR, "val")
        self.TEST_DIR = os.path.join(self.PROCESSED_DATA_DIR, "test")

        self.DATASET_CLASSES = {
            "Calculus": os.path.join(self.RAW_DATA_DIR, "Calculus/Calculus"),
            "Caries": os.path.join(
                self.RAW_DATA_DIR,
                "Data caries/Data caries/caries augmented data set/preview",
            ),
            "Gingivitis": os.path.join(self.RAW_DATA_DIR, "Gingivitis/Gingivitis"),
            "Ulcers": os.path.join(
                self.RAW_DATA_DIR,
                "Mouth Ulcer/Mouth Ulcer/Mouth_Ulcer_augmented_DataSet/preview",
            ),
            "Tooth-Discoloration": os.path.join(
                self.RAW_DATA_DIR,
                "Tooth Discoloration/Tooth Discoloration/Tooth_discoloration_augmented_dataser/preview",
            ),
            "Hypodontia": os.path.join(self.RAW_DATA_DIR, "hypodontia/hypodontia"),
        }

        self.IMAGE_WIDTH = image_width
        self.IMAGE_HEIGHT = image_height
        self.INPUT_SHAPE = (image_height, image_width, 3)

        self.BATCH_SIZE = batch_size
        self.EPOCHS = epochs
        self.LEARNING_RATE = learning_rate
        self.USE_AUGMENTATION = use_augmentation

        self.BASE_MODEL_TRAINABLE = base_model_trainable
        self.FINE_TUNE_AT = fine_tune_at
        self.NUM_CLASSES = num_classes

        # Two-phase fine-tuning: after training the head with the backbone
        # frozen, unfreeze the top ResNet layers (from FINE_TUNE_AT onward) and
        # continue training at a very small learning rate.
        self.USE_FINE_TUNING = use_fine_tuning
        self.FINE_TUNE_EPOCHS = fine_tune_epochs
        self.FINE_TUNE_LEARNING_RATE = fine_tune_learning_rate

        # Weight the loss inversely to class frequency to fight imbalance.
        self.USE_CLASS_WEIGHTS = use_class_weights

        self.SAVED_MODEL_DIR = os.path.join(self.BASE_DIR, "models")
        self.DEFAULT_MODEL_PATH = os.path.join(self.SAVED_MODEL_DIR, "model.keras")

        self.SEED = seed

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = Settings()
        return cls._instance
