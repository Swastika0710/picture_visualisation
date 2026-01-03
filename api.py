from fastapi import FastAPI, UploadFile, File
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from transformers import pipeline
from PIL import Image
import io

app = FastAPI(title="Animal Classifier")

# Serve static files at /static/*
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/")
def home():
    return FileResponse("static/index.html")

# Load model once at startup (CPU is fine)
clf = pipeline("image-classification", model="google/vit-base-patch16-224")

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    img_bytes = await file.read()
    img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
    preds = clf(img, top_k=5)
    return {"filename": file.filename, "top1": preds[0], "top5": preds}
