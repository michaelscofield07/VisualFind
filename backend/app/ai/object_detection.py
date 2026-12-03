from ultralytics import YOLO

model = YOLO("yolov8s.pt")
MODEL_VERSION = "yolov8s"

def detect(image_path: str):
    results = model(image_path, verbose=False)[0]
    detections = []
    for box in results.boxes:
        x_min, y_min, x_max, y_max = box.xyxy[0].tolist()
        detections.append({
            "class_name": results.names[int(box.cls[0])],
            "confidence": float(box.conf[0]),
            "x_min": int(x_min),
            "y_min": int(y_min),
            "x_max": int(x_max),
            "y_max": int(y_max),
        })
    return detections