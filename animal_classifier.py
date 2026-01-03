from transformers import pipeline
from PIL import Image
import sys

clf = pipeline("image-classification", model="google/vit-base-patch16-224")

def main(img_path: str):
    img = Image.open(img_path).convert("RGB")
    preds = clf(img, top_k=5)
    for p in preds:
        print(f"{p['label']}: {p['score']:.3f}")
    print("\nAnimal type (best guess):", preds[0]["label"])

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python animal_classifier.py path\\to\\image.jpg")
        raise SystemExit(1)
    main(sys.argv[1])
