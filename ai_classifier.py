"""
AI module for PitchFit (SE005 final project).

INPUT : one short question from a football player (+ optional playing position)
MODEL : a pretrained LLM (Gemini) controlled by a prompt - no training
OUTPUT: one label + a short tip
Labels match the app's own vocabulary (Speed / Strength / Endurance ...).
"""
import json
import os


def _load_env() -> None:
    """Load key=value pairs from .env next to this file without overriding existing env vars."""
    env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env")
    if not os.path.isfile(env_path):
        return
    with open(env_path, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key:
                os.environ.setdefault(key, val)


_load_env()

LABELS = [
    "Endurance",
    "Speed",
    "Strength",
    "Nutrition",
    "Recovery & Injury",
    "Out of scope",
]

# If the API reports an unknown model, open Google AI Studio and copy the newest Flash model name.
MODEL_NAME = os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite")

# THE PROMPT - the lecturer asks you to show it and explain what each part tells the model.
PROMPT_TEMPLATE = """You are a fitness assistant for amateur football players.
Task: read the player's question and classify it into EXACTLY ONE label from this list:
{labels}

Rules:
- Use only a label from the list, spelled exactly as written.
- If the question is not about football fitness, training, nutrition or recovery, use "Out of scope".
- "tip" is a safe suggestion of at most 2 sentences, written in the same language as the question.
  Take the playing position into account if one is given.
- If the question suggests a serious or long-lasting injury, tell the player to see a doctor.
- Reply with JSON only, no other text, in this form: {{"label": "...", "tip": "..."}}

Playing position: {position}
Question: {question}
"""


def build_prompt(question: str, position: str = "") -> str:
    return PROMPT_TEMPLATE.format(
        labels=", ".join(f'"{x}"' for x in LABELS),
        position=position or "not provided",
        question=question.strip(),
    )


def parse_result(raw_text: str) -> dict:
    """Turn the model's reply into a safe dict. Unknown label -> 'Out of scope'."""
    text = (raw_text or "").strip()
    if text.startswith("```"):
        text = text.strip("`")
        if text.lower().startswith("json"):
            text = text[4:]
    try:
        data = json.loads(text)
        label = data.get("label", "")
        tip = data.get("tip", "")
    except (json.JSONDecodeError, AttributeError):
        return {"label": "Out of scope", "tip": "Could not read the model's answer. Please try again."}
    if label not in LABELS:
        label = "Out of scope"
    return {"label": label, "tip": tip}


def _call_llm(prompt: str) -> str:
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0,  # 0 = stable output, easier to test
        ),
    )
    return response.text


def classify(question: str, position: str = "") -> dict:
    if not question or not question.strip():
        return {"label": "Out of scope", "tip": "Please enter a question."}
    return parse_result(_call_llm(build_prompt(question, position)))


# Three required test cases (+1 extra). Record: input, expected result, actual result.
TEST_CASES = [
    ("I play full back and run out of breath late in the match", "Full Back (FB)", "Endurance"),
    ("How can I get faster over the first 10 metres?", "Striker (ST)", "Speed"),
    ("Bữa trước trận 3 tiếng nên ăn gì để có năng lượng?", "Central Midfielder (CM)", "Nutrition"),
    ("What is the weather in Saigon today?", "", "Out of scope"),
]

if __name__ == "__main__":
    for question, position, expected in TEST_CASES:
        result = classify(question, position)
        status = "PASS" if result["label"] == expected else "FAIL"
        print(f"Input    : {question} (position: {position or '-'})")
        print(f"Expected : {expected}")
        print(f"Actual   : {result['label']} -> {result['tip']}")
        print(f"Result   : {status}\n")
