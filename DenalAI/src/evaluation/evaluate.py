"""End-to-end evaluation of the trained model via the real inference pipeline.

This script exercises the exact ``Predictor`` class that the API uses, running
many images per class through it and reporting:

  * Overall accuracy
  * Per-class accuracy (recall) with correct / total counts
  * A confusion matrix (true label -> predicted label)
  * A few concrete misclassification examples per class

Because it goes through ``Predictor`` (which loads ``models/model.keras`` and
resolves class names from the training directory), it validates that the model
predicts each disease correctly and is NOT confusing one disease for another.

Run:
    python -m src.evaluation.evaluate
    python -m src.evaluation.evaluate --split test --per-class 100
"""

import os
import argparse
import random
from collections import defaultdict

from src.config.settings import Settings
from src.inference.predict import Predictor

IMAGE_EXTS = (".png", ".jpg", ".jpeg", ".bmp")


def _list_images(folder):
    return [
        os.path.join(folder, f)
        for f in os.listdir(folder)
        if f.lower().endswith(IMAGE_EXTS) and os.path.isfile(os.path.join(folder, f))
    ]


def evaluate(split="test", per_class=100, seed=42, max_examples=3):
    cfg = Settings.get_instance()
    split_dir = os.path.join(cfg.PROCESSED_DATA_DIR, split)

    if not os.path.isdir(split_dir):
        raise FileNotFoundError(
            f"Split directory not found: {split_dir}. "
            f"Run `python -m src.utils.prepare_data` first."
        )

    predictor = Predictor()
    class_names = predictor.class_names
    print("=" * 70)
    print(f"Evaluating split='{split}'  |  up to {per_class} images per class")
    print(f"Model classes (in order): {class_names}")
    print("=" * 70)

    # confusion[true][pred] = count
    confusion = defaultdict(lambda: defaultdict(int))
    per_class_total = defaultdict(int)
    per_class_correct = defaultdict(int)
    misclassified_examples = defaultdict(list)
    total = 0
    correct = 0

    random.seed(seed)

    # Iterate over the actual on-disk class folders for ground truth.
    true_classes = sorted(
        d for d in os.listdir(split_dir) if os.path.isdir(os.path.join(split_dir, d))
    )

    for true_class in true_classes:
        class_dir = os.path.join(split_dir, true_class)
        images = _list_images(class_dir)
        random.shuffle(images)
        images = images[:per_class]

        for img_path in images:
            with open(img_path, "rb") as f:
                result = predictor.predict(f)
            pred_class = result["class"]

            confusion[true_class][pred_class] += 1
            per_class_total[true_class] += 1
            total += 1

            if pred_class == true_class:
                per_class_correct[true_class] += 1
                correct += 1
            elif len(misclassified_examples[true_class]) < max_examples:
                misclassified_examples[true_class].append(
                    (
                        os.path.basename(img_path),
                        pred_class,
                        round(result["confidence"], 3),
                    )
                )

        acc = (
            per_class_correct[true_class] / per_class_total[true_class]
            if per_class_total[true_class]
            else 0.0
        )
        print(
            f"[{true_class:20s}] "
            f"correct {per_class_correct[true_class]:4d}/"
            f"{per_class_total[true_class]:<4d}  "
            f"accuracy = {acc:6.2%}"
        )

    overall = correct / total if total else 0.0
    print("-" * 70)
    print(f"OVERALL ACCURACY: {correct}/{total} = {overall:.2%}")
    print("=" * 70)

    # Confusion matrix
    print("\nCONFUSION MATRIX (rows = true, cols = predicted)")
    header = "true \\ pred".ljust(20) + "".join(c[:10].rjust(12) for c in class_names)
    print(header)
    for true_class in true_classes:
        row = true_class.ljust(20)
        for pred_class in class_names:
            row += str(confusion[true_class].get(pred_class, 0)).rjust(12)
        print(row)

    # Misclassification examples
    print("\nMISCLASSIFICATION EXAMPLES (true -> predicted @ confidence)")
    any_errors = False
    for true_class in true_classes:
        for fname, pred, conf in misclassified_examples[true_class]:
            any_errors = True
            print(f"  {true_class:20s} -> {pred:20s} @ {conf}   ({fname})")
    if not any_errors:
        print("  None - every sampled image was classified correctly.")

    return {
        "overall_accuracy": overall,
        "per_class": {
            c: (per_class_correct[c], per_class_total[c]) for c in true_classes
        },
    }


def main():
    parser = argparse.ArgumentParser(description="Evaluate the oral disease model.")
    parser.add_argument(
        "--split",
        default="test",
        choices=["train", "val", "test"],
        help="Which dataset split to evaluate (default: test).",
    )
    parser.add_argument(
        "--per-class",
        type=int,
        default=100,
        help="Max images to test per class (default: 100).",
    )
    parser.add_argument(
        "--seed", type=int, default=42, help="Random seed for sampling."
    )
    args = parser.parse_args()
    evaluate(split=args.split, per_class=args.per_class, seed=args.seed)


if __name__ == "__main__":
    main()
