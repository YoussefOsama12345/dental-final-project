from tensorflow.keras.optimizers import Adam
from src.config.settings import Settings


class ModelCompiler:
    @staticmethod
    def compile_model(model, learning_rate=None):
        """Compile the model.

        ``learning_rate`` may be a float or a Keras LR schedule (e.g. cosine
        decay). When omitted, the default from Settings is used.
        """
        cfg = Settings.get_instance()

        if learning_rate is None:
            learning_rate = cfg.LEARNING_RATE

        optimizer = Adam(learning_rate=learning_rate)

        model.compile(
            optimizer=optimizer,
            loss="categorical_crossentropy",
            metrics=["accuracy"],
        )

        return model
