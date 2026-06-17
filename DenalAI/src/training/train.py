import os
import tensorflow as tf
from src.config.settings import Settings
from src.model.model_builder import ModelBuilder
from src.model.compile import ModelCompiler
from src.utils.dataLoader import DataLoader
from src.utils.augmentation import Augmentation
from src.utils.class_weights import compute_class_weights
from src.model.callbacks import CallbacksFactory


class ModelTrainer:
    @staticmethod
    def load_dataset():
        cfg = Settings.get_instance()
        img_size = (cfg.IMAGE_HEIGHT, cfg.IMAGE_WIDTH)
        batch_size = cfg.BATCH_SIZE
        train_ds = DataLoader.load_dataset(
            cfg.TRAIN_DIR, img_size, batch_size, shuffle=True
        )
        val_ds = DataLoader.load_dataset(
            cfg.VAL_DIR, img_size, batch_size, shuffle=False
        )
        return train_ds, val_ds

    @staticmethod
    def _cosine_schedule(initial_lr, steps_per_epoch, epochs):
        """Cosine decay learning-rate schedule for smooth convergence."""
        return tf.keras.optimizers.schedules.CosineDecay(
            initial_learning_rate=initial_lr,
            decay_steps=max(1, steps_per_epoch * epochs),
            alpha=0.01,  # final LR = 1% of initial
        )

    @staticmethod
    def train_model():
        cfg = Settings.get_instance()

        print("Loading dataset...")
        train_ds, val_ds = ModelTrainer.load_dataset()
        steps_per_epoch = int(train_ds.cardinality().numpy())
        print(f"Dataset loaded ({steps_per_epoch} steps/epoch)")

        print("Applying augmentation...")
        train_ds = Augmentation.apply_augmentation_layer(train_ds)
        val_ds = val_ds.cache().prefetch(tf.data.AUTOTUNE)
        print("Augmentation applied successfully")

        class_weights = None
        if cfg.USE_CLASS_WEIGHTS:
            print("Computing class weights (handling imbalance)...")
            class_weights = compute_class_weights()

        print("Building model...")
        model = ModelBuilder.build_model()

        # ------------------------------------------------------------------
        # Phase 1: train the classifier head with the backbone frozen.
        # ------------------------------------------------------------------
        print("\n=== Phase 1: training classifier head (backbone frozen) ===")
        lr_schedule = ModelTrainer._cosine_schedule(
            cfg.LEARNING_RATE, steps_per_epoch, cfg.EPOCHS
        )
        model = ModelCompiler.compile_model(model, learning_rate=lr_schedule)
        callbacks = CallbacksFactory.get_callbacks(use_reduce_lr=False)

        history = model.fit(
            train_ds,
            epochs=cfg.EPOCHS,
            validation_data=val_ds,
            callbacks=callbacks,
            class_weight=class_weights,
        )

        # ------------------------------------------------------------------
        # Phase 2: unfreeze the top backbone layers and fine-tune at a tiny LR.
        # ------------------------------------------------------------------
        if cfg.USE_FINE_TUNING:
            print("\n=== Phase 2: fine-tuning top backbone layers ===")
            model = ModelBuilder.unfreeze_top_layers(model, cfg.FINE_TUNE_AT)

            ft_schedule = ModelTrainer._cosine_schedule(
                cfg.FINE_TUNE_LEARNING_RATE,
                steps_per_epoch,
                cfg.FINE_TUNE_EPOCHS,
            )
            # Recompile so the new trainable flags + LR take effect.
            model = ModelCompiler.compile_model(model, learning_rate=ft_schedule)
            ft_callbacks = CallbacksFactory.get_callbacks(use_reduce_lr=False)

            history = model.fit(
                train_ds,
                epochs=cfg.FINE_TUNE_EPOCHS,
                validation_data=val_ds,
                callbacks=ft_callbacks,
                class_weight=class_weights,
            )

        print(f"\nSaving model to: {cfg.DEFAULT_MODEL_PATH}")
        os.makedirs(cfg.SAVED_MODEL_DIR, exist_ok=True)
        model.save(cfg.DEFAULT_MODEL_PATH)
        print("Model saved successfully")

        return history, model
