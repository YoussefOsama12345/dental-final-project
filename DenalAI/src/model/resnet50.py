import tensorflow as tf
from tensorflow.keras.applications import ResNet50V2
from src.config.settings import Settings


def get_resnet50v2_base(input_shape, trainable):
    cfg = Settings.get_instance()

    base_model = ResNet50V2(
        include_top=False,
        weights="imagenet",
        input_shape=input_shape,
        name="resnet50v2_base",
    )

    base_model.trainable = trainable

    if trainable:
        for layer in base_model.layers[: cfg.FINE_TUNE_AT]:
            layer.trainable = False
        for layer in base_model.layers[cfg.FINE_TUNE_AT :]:
            layer.trainable = True

    return base_model
