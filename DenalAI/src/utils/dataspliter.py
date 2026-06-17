import os
import shutil
import random


class DataSplitter:
    @staticmethod
    def split_class(
        class_dir,
        output_dir,
        ratio=(0.7, 0.2, 0.1),
        move=False,
        seed=None,
        shuffle=True,
        exts=(".png", ".jpg", ".jpeg"),
        verbose=True,
    ):
    
        if sum(ratio) != 1:
            raise ValueError("Split ratios must sum to 1.0")

        if not os.path.isdir(class_dir):
            raise FileNotFoundError(f"Not a directory: {class_dir}")

        class_name = os.path.basename(class_dir)

        images = [f for f in os.listdir(class_dir) if f.lower().endswith(exts)]
        total = len(images)

        if total == 0:
            if verbose:
                print(f"No images in {class_name}")
            return None

        if seed is not None:
            random.seed(seed)
        if shuffle:
            random.shuffle(images)

        train_p, val_p, _ = ratio
        train_end = int(total * train_p)
        val_end = train_end + int(total * val_p)

        splits = {
            "train": images[:train_end],
            "val": images[train_end:val_end],
            "test": images[val_end:]
        }

        # Create folders + copy/move images
        for split_name, file_list in splits.items():
            split_path = os.path.join(output_dir, split_name, class_name)
            os.makedirs(split_path, exist_ok=True)

            for img in file_list:
                src = os.path.join(class_dir, img)
                dst = os.path.join(split_path, img)
                shutil.move(src, dst) if move else shutil.copy2(src, dst)

        if verbose:
            print(f"[{class_name}] total={total}, train={len(splits['train'])}, val={len(splits['val'])}, test={len(splits['test'])}")

        return {
            "class": class_name,
            "total": total,
            "train": len(splits["train"]),
            "val": len(splits["val"]),
            "test": len(splits["test"]),
        }

    @staticmethod
    def split_dataset(
        data_dir,
        output_dir,
        ratio=(0.7, 0.2, 0.1),
        move=False,
        seed=None,
        shuffle=True,
        exts=(".png", ".jpg", ".jpeg"),
        verbose=True,
    ):
        if not os.path.isdir(data_dir):
            raise FileNotFoundError(f"Dataset not found: {data_dir}")

        summary = []

        for class_name in os.listdir(data_dir):
            class_path = os.path.join(data_dir, class_name)
            if not os.path.isdir(class_path):
                continue

            info = DataSplitter.split_class(
                class_path,
                output_dir,
                ratio=ratio,
                move=move,
                seed=seed,
                shuffle=shuffle,
                exts=exts,
                verbose=verbose,
            )

            if info:
                summary.append(info)

        return summary
