import tensorflow as tf

class DataLoader:
    @staticmethod
    def load_dataset(path, img_size, batch_size, shuffle=True):
        return tf.keras.preprocessing.image_dataset_from_directory(
            path,
            image_size=img_size,
            batch_size=batch_size,
            label_mode="categorical",
            shuffle=shuffle,
        )