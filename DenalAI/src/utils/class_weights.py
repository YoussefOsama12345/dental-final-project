"""Compute class weights to counteract class imbalance during training.

The training set is imbalanced (e.g. Calculus ~907 images vs Ulcers ~1778).
Without correction, the model is biased toward the majority classes. Class
weights scale each class's loss inversely to its frequency, so the model
"pays more attention" to under-represented classes like Calculus.

The class index order MUST match the model's output order, which Keras derives
from the alphabetically sorted training subfolder names.
"""

import os

from src.config.settings import Settings

IMAGE_EXTS = (".png", ".jpg", ".jpeg", ".bmp")


def compute_class_weights():
    """Return a dict {class_index: weight} using the balanced heuristic.

    weight[c] = total_samples / (num_classes * count[c])
    """
    cfg = Settings.get_instance()
    train_dir = cfg.TRAIN_DIR

    if not os.path.isdir(train_dir):
        raise FileNotFoundError(f"Train directory not found: {train_dir}")

    class_names = sorted(
        d for d in os.listdir(train_dir) if os.path.isdir(os.path.join(train_dir, d))
    )

    counts = []
    for class_name in class_names:
        class_dir = os.path.join(train_dir, class_name)
        n = sum(
            1
            for f in os.listdir(class_dir)
            if f.lower().endswith(IMAGE_EXTS)
            and os.path.isfile(os.path.join(class_dir, f))
        )
        counts.append(n)

    total = sum(counts)
    num_classes = len(class_names)

    class_weights = {}
    for idx, (name, count) in enumerate(zip(class_names, counts)):
        weight = total / (num_classes * count) if count > 0 else 1.0
        class_weights[idx] = weight
        print(f"  [{idx}] {name:20s} count={count:5d}  weight={weight:.3f}")

    return class_weights


if __name__ == "__main__":
    print("Class weights:")
    compute_class_weights()
