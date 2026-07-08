"""
Minimal FastAPI wiring showing how preprocessing.py + inference.py fit
together. Adjust paths / route names to match your actual project.
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI, File, HTTPException, UploadFile

from service.preprocessing import preprocess_audio
from service.inference import load_model, predict_diseases

ml_state = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Loads the model + classes exactly once, at server startup.
    model, classes = load_model()
    ml_state["model"] = model
    ml_state["classes"] = classes
    yield
    ml_state.clear()


app = FastAPI(lifespan=lifespan)


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    audio_bytes = await file.read()

    try:
        spectrograms = preprocess_audio(audio_bytes)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    predictions = predict_diseases(
        spectrograms, model=ml_state["model"], classes=ml_state["classes"]
    )

    if not predictions:
        raise HTTPException(status_code=500, detail="Model returned no predictions.")

    # ASSUMPTION: predict_diseases returns a list of dicts like
    # [{"label": "...", "confidence": 0.87}, ...] sorted best-first.
    # If your actual shape differs (e.g. a dict of label -> confidence,
    # or keys named differently), tell me and I'll adjust this mapping —
    # everything below this line is the only part that depends on it.
    top = predictions[0]

    return {
        "prediction": top["disease"],
        "confidence": top["confidence"],
        "status": "success",
    }