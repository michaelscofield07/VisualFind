import cv2
import numpy as np
from PIL import Image

MODEL_VERSION = "cv2-laplacian-kmeans1-v1"


def compute_blur_score(image_path: str) -> float:
    """Compute focus/sharpness score using variance of the Laplacian (higher = sharper)."""
    gray = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
    if gray is None:
        raise ValueError(f"Could not read image at {image_path}")
    return float(cv2.Laplacian(gray, cv2.CV_64F).var())


def compute_brightness(image_path: str) -> float:
    """Compute mean pixel luminance in [0.0, 255.0] from grayscale pixels."""
    gray = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
    if gray is None:
        raise ValueError(f"Could not read image at {image_path}")
    return float(gray.mean())


def compute_dominant_color(image_path: str) -> str:
    """Compute dominant color hex string using k-means (k=1) on a 32x32 RGB downsample.

    Justification: k=1 k-means on a 32x32 thumbnail gives a deterministic, smooth
    representative color in O(1) time without histogram-binning quantization artifacts.
    """
    with Image.open(image_path) as img:
        small = img.convert("RGB").resize((32, 32))
        pixels = np.float32(np.asarray(small).reshape(-1, 3))

    criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 10, 1.0)
    _, _, centers = cv2.kmeans(pixels, 1, None, criteria, 1, cv2.KMEANS_RANDOM_CENTERS)
    r, g, b = [int(round(c)) for c in centers[0]]
    return f"#{r:02x}{g:02x}{b:02x}"
