# Animal Classifier (FastAPI + Static Frontend)

A simple image classification web app using FastAPI and Hugging Face Transformers.

## Features
- Upload an image in the browser.
- FastAPI endpoint `POST /predict` returns Top-1 and Top-5 predictions.
- Serves a simple frontend from `static/` at `GET /`.

## Project Structure
```text
picture_visualisation/
  api.py
  static/
    index.html
    app.js
    styles.css
