# PitchFit - Football Fitness + AI Coach

Web app (React, no build step) that builds nutrition and training plans by playing position,
plus an **AI Coach** page: the player types one question and the app returns one category
(Endurance / Speed / Strength / Nutrition / Recovery & Injury / Out of scope) and a short tip.

## How the AI part works
- Input: one short text question (+ playing position taken from the saved Player Metrics)
- Model: a **pretrained** LLM (Gemini) controlled by a prompt (see `PROMPT_TEMPLATE` in `ai_classifier.py`). No training.
- Output: `{"label": "...", "tip": "..."}` shown on the AI Coach page
- Flow: browser -> `POST /api/classify` (server.py) -> Gemini -> JSON -> browser.
  The API key stays on the server.

## Run locally with Docker
```bash
docker build -t pitchfit .
docker run -p 8000:8000 -e GEMINI_API_KEY=your_key_here pitchfit
```
Open http://localhost:8000 and choose **AI Coach** in the sidebar.

## Run without Docker
```bash
pip install -r requirements.txt
export GEMINI_API_KEY=your_key_here     # Windows PowerShell: $env:GEMINI_API_KEY="your_key_here"
python server.py
```

## Test results
Run `python ai_classifier.py` and copy the printed results here.

| # | Input | Expected | Actual | Pass/Fail |
|---|-------|----------|--------|-----------|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

## Team contributions
| Member | Contribution |
|--------|--------------|
| | |

> AI suggestions are for reference only and do not replace a doctor or a nutritionist.
