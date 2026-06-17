from tensorflow.keras import Model
from tensorflow.keras.layers import Dense, Dropout, GlobalAveragePooling2D, Input
from tensorflow.keras.applications.resnet_v2 import preprocess_input
from src.model.resnet50 import get_resnet50v2_base
from src.config.settings import Settings


class ModelBuilder:
    @staticmethod
    def build_model():
        cfg = Settings.get_instance()

        base_model = get_resnet50v2_base(
            input_shape=cfg.INPUT_SHAPE, trainable=cfg.BASE_MODEL_TRAINABLE
        )

        # Bake the ResNet50V2-specific preprocessing into the model so that
        # training and inference always use the exact same normalization
        # (raw [0, 255] pixels -> [-1, 1]). This is the single source of truth
        # and prevents train/inference preprocessing mismatch.
        inputs = Input(shape=cfg.INPUT_SHAPE, name="input_image")
        x = preprocess_input(inputs)
        # Keep the base model's BatchNorm layers in inference mode even when
        # fine-tuning. This is the Keras-recommended transfer-learning practice
        # and keeps the running statistics stable, which improves accuracy.
        x = base_model(x, training=False)
        x = GlobalAveragePooling2D(name="gap")(x)
        # A dense "head" on top of the frozen backbone gives the classifier
        # enough capacity to separate the 6 oral-disease classes. This mirrors
        # the proven notebook architecture that reached ~92% test accuracy.
        x = Dense(128, activation="relu", name="head_dense")(x)
        x = Dropout(0.3, name="dropout")(x)
        outputs = Dense(cfg.NUM_CLASSES, activation="softmax", name="predictions")(x)

        model = Model(inputs=inputs, outputs=outputs, name="ResNet50V2_Classifier")
        return model

    @staticmethod
    def unfreeze_top_layers(model, fine_tune_at=None):
        """Unfreeze the top layers of the ResNet backbone for fine-tuning.

        Phase 1 trains the classifier head with the backbone frozen. This
        method enables phase 2: it unfreezes the ResNet layers from
        ``fine_tune_at`` onward so they can adapt to oral-disease images, while
        keeping the lower (generic) layers frozen.

        BatchNorm layers are deliberately kept frozen (in inference mode) to
        preserve their ImageNet running statistics, which is the recommended
        fine-tuning practice and avoids destabilizing training.
        """
        import tensorflow as tf

        cfg = Settings.get_instance()
        if fine_tune_at is None:
            fine_tune_at = cfg.FINE_TUNE_AT

        base_model = model.get_layer("resnet50v2_base")
        base_model.trainable = True

        for layer in base_model.layers[:fine_tune_at]:
            layer.trainable = False
        for layer in base_model.layers[fine_tune_at:]:
            # Keep BatchNorm frozen even in the unfrozen region.
            if isinstance(layer, tf.keras.layers.BatchNormalization):
                layer.trainable = False
            else:
                layer.trainable = True

        trainable_count = sum(1 for layer in base_model.layers if layer.trainable)
        print(
            f"Unfroze backbone from layer {fine_tune_at}: "
            f"{trainable_count}/{len(base_model.layers)} backbone layers now trainable."
        )
        return model
