import tensorflow as tf
from src.config.settings import Settings


class CallbacksFactory:
    @staticmethod
    def get_callbacks(use_reduce_lr=True):
        """Build training callbacks.

        ``use_reduce_lr`` should be False when an LR *schedule* (e.g. cosine
        decay) drives the optimizer, because ReduceLROnPlateau cannot mutate a
        scheduled learning rate and would raise an error.
        """
        cfg = Settings.get_instance()

        early_cb = tf.keras.callbacks.EarlyStopping(
            monitor="val_loss",
            patience=7,
            restore_best_weights=True,
        )

        checkpoint_cb = tf.keras.callbacks.ModelCheckpoint(
            filepath=cfg.DEFAULT_MODEL_PATH,
            monitor="val_loss",
            save_best_only=True,
            verbose=1,
        )

        callbacks = [early_cb, checkpoint_cb]

        if use_reduce_lr:
            reduce_lr_cb = tf.keras.callbacks.ReduceLROnPlateau(
                monitor="val_loss",
                factor=0.2,
                patience=3,
                min_lr=1e-6,
                verbose=1,
            )
            callbacks.append(reduce_lr_cb)

        return callbacks
