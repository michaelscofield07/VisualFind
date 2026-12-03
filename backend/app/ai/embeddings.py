from transformers import CLIPModel, CLIPProcessor
from PIL import Image
import torch

model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32")
processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")
MODEL_VERSION = "clip-vit-base-patch32"

def embed_image(image_path: str):
    """Return the L2-normalised 512-dim CLIP image embedding."""
    image = Image.open(image_path).convert("RGB")
    inputs = processor(images=image, return_tensors="pt")
    with torch.no_grad():
        output = model.get_image_features(**inputs)
        if isinstance(output, torch.Tensor):
            # Older transformers returned the projected embedding directly.
            features = output
        else:
            # transformers 5.x returns BaseModelOutputWithPooling whose
            # pooler_output is already CLIP's projected 512-dim embedding.
            features = output.pooler_output
        features = torch.nn.functional.normalize(features, dim=-1)
    return features[0].tolist()


def embed_text(text: str) -> list[float]:
    """Return the L2-normalised 512-dim CLIP text embedding using the loaded model."""
    inputs = processor(text=[text], return_tensors="pt", padding=True, truncation=True)
    with torch.no_grad():
        output = model.get_text_features(**inputs)
        if isinstance(output, torch.Tensor):
            features = output
        else:
            features = output.pooler_output
        features = torch.nn.functional.normalize(features, dim=-1)
    return features[0].tolist()