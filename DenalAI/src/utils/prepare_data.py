"""Prepare a clean train/val/test dataset from the nested raw data folders.

The raw dataset under ``data/train`` uses deeply nested, inconsistent folder
names (e.g. ``Mouth Ulcer/Mouth Ulcer/Mouth_Ulcer_augmented_DataSet/preview``).
Keras' ``image_dataset_from_directory`` needs a flat ``<split>/<class>/*.jpg``
layout where every top-level folder name is exactly the class label.

This script maps each known source folder to a clean class name and performs a
reproducible train/val/test split into ``data/processed``.

Run:
    python -m src.utils.prepare_data
"""

import os
import shutil
import random

from src.config.settings import Settings

# Maps clean class label -> source folder (relative to data/train).
# Keep these labels in sync with Settings.DATASET_CLASSES.
SOURCE_FOLDERS = {
    "Calculus": "Calculus/Calculus",
    "Caries": "Data caries/Data caries/caries augmented data set/preview",
    "Gingivitis": "Gingivitis/Gingivitis",
    "Ulcers": "Mouth Ulcer/Mouth Ulcer/Mouth_Ulcer_augmented_DataSet/preview",
    "Tooth-Discoloration": (
        "Tooth Discoloration/Tooth Discoloration/"
        "Tooth_discoloration_augmented_dataser/preview"
    ),
    "Hypodontia": "hypodontia/hypodontia",
}

IMAGE_EXTS = (".png", ".jpg", ".jpeg", ".bmp")


def prepare(
    ratio=(0.7, 0.15, 0.15),
    seed=42,
    clean=True,
):
    """Build data/processed/{train,val,test}/<class> from raw nested folders."""
    cfg = Settings.get_instance()
    raw_train_dir = cfg.RAW_DATA_DIR
    processed_dir = cfg.PROCESSED_DATA_DIR

    if abs(sum(ratio) - 1.0) > 1e-6:
        raise ValueError("Split ratios must sum to 1.0")

    if clean and os.path.isdir(processed_dir):
        print(f"Removing existing processed dir: {processed_dir}")
        shutil.rmtree(processed_dir)

    train_p, val_p, _ = ratio
    summary = []

    for class_name, rel_path in SOURCE_FOLDERS.items():
        src_dir = os.path.join(raw_train_dir, rel_path)
        if not os.path.isdir(src_dir):
            raise FileNotFoundError(
                f"Source folder for class '{class_name}' not found: {src_dir}"
            )

        images = [
            f
            for f in os.listdir(src_dir)
            if f.lower().endswith(IMAGE_EXTS)
            and os.path.isfile(os.path.join(src_dir, f))
        ]

        if not images:
            raise ValueError(f"No images found for class '{class_name}' in {src_dir}")

        random.seed(seed)
        random.shuffle(images)

        total = len(images)
        train_end = int(total * train_p)
        val_end = train_end + int(total * val_p)

        splits = {
            "train": images[:train_end],
            "val": images[train_end:val_end],
            "test": images[val_end:],
        }

        for split_name, files in splits.items():
            dst_dir = os.path.join(processed_dir, split_name, class_name)
            os.makedirs(dst_dir, exist_ok=True)
            for img in files:
                shutil.copy2(
                    os.path.join(src_dir, img),
                    os.path.join(dst_dir, img),
                )

        summary.append(
            {
                "class": class_name,
                "total": total,
                "train": len(splits["train"]),
                "val": len(splits["val"]),
                "test": len(splits["test"]),
            }
        )
        print(
            f"[{class_name:20s}] total={total:5d}  "
            f"train={len(splits['train']):5d}  "
            f"val={len(splits['val']):5d}  "
            f"test={len(splits['test']):5d}"
        )

    print("\nClass label order (must match model output order):")
    print(sorted(SOURCE_FOLDERS.keys()))
    return summary


if __name__ == "__main__":
    prepare()
