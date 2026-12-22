"""Tiny backend: serves the PitchFit web files and exposes POST /api/classify.
The API key stays here on the server and never reaches the browser or GitHub."""
import os

from flask import Flask, jsonify, request, send_from_directory

from ai_classifier import classify

BASE = os.path.dirname(os.path.abspath(__file__))
app = Flask(__name__, static_folder=None)  # only the routes below are public


@app.get("/")
def index():
    return send_from_directory(BASE, "index.html")


@app.get("/styles.css")
def styles():
    return send_from_directory(BASE, "styles.css")


@app.get("/js/<path:name>")
def scripts(name):
    return send_from_directory(os.path.join(BASE, "js"), name)


@app.post("/api/classify")
def api_classify():
    data = request.get_json(silent=True) or {}
    question = str(data.get("question", "")).strip()
    position = str(data.get("position", "")).strip()
    if not question:
        return jsonify(error="Please enter a question."), 400
    if len(question) > 500:
        return jsonify(error="Question is too long (max 500 characters)."), 400
    try:
        return jsonify(classify(question, position))
    except Exception:
        app.logger.exception("AI call failed")
        return jsonify(error="AI service is unavailable. Check the API key and try again."), 502


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 8000)))
