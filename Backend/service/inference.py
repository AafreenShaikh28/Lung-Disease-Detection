"""
Inference — loads the trained model + label classes once, then predicts
disease + confidence from preprocessed audio chunks.
"""

from typing import Dict, List, Optional

import numpy as np
import tensorflow as tf

MODEL_PATH = "/Users/aafs/Documents/Python_Projects/lungDiseaseDetection/Model/best_pulmosense_model.keras"
CLASSES_PATH = "/Users/aafs/Documents/Python_Projects/lungDiseaseDetection/Model/classes.npy"

# Module-level cache so the (large) model is loaded exactly once per process.
_model: Optional[tf.keras.Model] = None
_classes: Optional[np.ndarray] = None


def load_model(model_path: str = MODEL_PATH, classes_path: str = CLASSES_PATH):
    """
    Call this ONCE at FastAPI startup (e.g. in a `lifespan` handler) —
    never per-request, since loading a Keras model is expensive.
    """
    global _model, _classes
    _model = tf.keras.models.load_model(model_path)
    _classes = np.load(classes_path, allow_pickle=True)
    return _model, _classes


def predict_diseases(
    spectrograms: np.ndarray,
    model: Optional[tf.keras.Model] = None,
    classes: Optional[np.ndarray] = None,
    top_k: Optional[int] = None,
) -> List[Dict[str, float]]:
    """
    Runs inference on every 5s chunk of one recording (output of
    preprocess_audio) and returns disease predictions with confidence.

    Per-chunk softmax probabilities are averaged across the whole
    recording, so a single prediction represents the full clip rather
    than one 5-second window.

    Args:
        spectrograms: (n_chunks, 128, 157, 4) array from preprocess_audio()
        model / classes: pass explicitly (e.g. from app state), or omit
            to use whatever load_model() cached at startup.
        top_k: if set, only return the top K diseases instead of all.

    Returns:
        List of {"disease": str, "confidence": float}, sorted descending
        by confidence. Confidence is a plain 0-1 float (softmax probability).
    """
    model = model or _model
    classes = classes if classes is not None else _classes
    if model is None or classes is None:
        raise RuntimeError("Model not loaded — call load_model() at startup first.")

    probs_per_chunk = model.predict(spectrograms, verbose=0)  # (n_chunks, n_classes)
    avg_probs = probs_per_chunk.mean(axis=0)  # (n_classes,)

    order = np.argsort(avg_probs)[::-1]
    if top_k:
        order = order[:top_k]

    return [
        {"disease": str(classes[i]), "confidence": round(float(avg_probs[i]), 4)}
        for i in order
    ]