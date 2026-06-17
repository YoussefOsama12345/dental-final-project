import tensorflow as tf


class Augmentation:
    @staticmethod
    def apply_augmentation_layer(train_ds):
        """Apply geometric + photometric augmentation to the training set.

        The geometric layers (rotation/flip/zoom) help the model generalize to
        different orientations. The photometric ops (brightness, contrast,
        saturation, hue) are especially important here: the hardest class pair
        is Calculus vs Gingivitis, which differ mainly by color/texture cues.
        Jittering color makes the model rely on robust features instead of
        absolute color, reducing that confusion.

        Augmentation is applied only to the training data (``training=True``)
        and runs on raw [0, 255] pixels, before the model's internal
        ``preprocess_input`` step.
        """
        geometric = tf.keras.Sequential(
            [
                tf.keras.layers.RandomRotation(0.15),
                tf.keras.layers.RandomFlip("horizontal"),
                tf.keras.layers.RandomZoom(0.2),
                tf.keras.layers.RandomTranslation(0.1, 0.1),
            ],
            name="geometric_augmentation",
        )

        def photometric(image):
            image = tf.image.random_brightness(image, max_delta=30.0)
            image = tf.image.random_contrast(image, lower=0.8, upper=1.2)
            image = tf.image.random_saturation(image, lower=0.8, upper=1.2)
            image = tf.image.random_hue(image, max_delta=0.05)
            # Keep pixels in the valid [0, 255] range after photometric ops.
            return tf.clip_by_value(image, 0.0, 255.0)

        def augment(x, y):
            x = geometric(x, training=True)
            x = photometric(x)
            return x, y

        train_ds = train_ds.map(augment, num_parallel_calls=tf.data.AUTOTUNE).prefetch(
            tf.data.AUTOTUNE
        )

        return train_ds
