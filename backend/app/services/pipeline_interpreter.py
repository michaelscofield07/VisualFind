import json
import os
import requests
from pydantic import ValidationError

from app.core.config import settings
from app.schemas.pipeline import PipelinePlan, PipelineStep

GROQ_CHAT_COMPLETIONS_URL = "https://api.groq.com/openai/v1/chat/completions"

SYSTEM_PROMPT = """You are a strict VisualFind pipeline planner.
Your ONLY job is to translate a user's natural-language image workflow instruction into a JSON object matching this exact schema:

{
  "steps": [
    {
      "type": "<one of the 6 allowed types below>",
      "object_classes": ["..."],
      "quality_filter": {"min_blur_score": null, "max_blur_score": null, "min_brightness": null, "max_brightness": null},
      "spatial_relation": {"object_a": "...", "relation": "left_of|right_of|above|below|near", "object_b": "..."},
      "duplicate_mode": "keep_one_per_group" | "exclude_all_duplicates",
      "min_cluster_size": 2,
      "description": "short step summary"
    }
  ],
  "error": null
}

Allowed step "type" values (ONLY these 6 exist):
1. "filter_object" — keep images containing ALL classes in "object_classes" (e.g. ["bus"], ["person", "tie"]).
2. "filter_quality" — filter by blur_score / brightness using "quality_filter".
   - Sharp / non-blurry photos: {"min_blur_score": 100.0}
   - Blurry photos only: {"max_blur_score": 50.0}
   - Bright / well-lit photos: {"min_brightness": 60.0}
   - Dark photos: {"max_brightness": 60.0}
3. "filter_spatial" — filter by spatial relationship using "spatial_relation": {"object_a": "...", "relation": "left_of|right_of|above|below|near", "object_b": "..."}.
4. "filter_duplicates" — deduplicate using "duplicate_mode": "keep_one_per_group" (default) or "exclude_all_duplicates".
5. "group_by_objects" — group remaining images by their detected object class names.
6. "cluster" — cluster remaining images by visual similarity (optional "min_cluster_size" >= 2).

Rules:
- Omit unused fields or leave them null/default, except "type" which is required on every step.
- NEVER invent new step types, SQL, Python, or code.
- If the user asks for ANY unsupported operation (such as resizing, cropping, rotating, deleting, renaming, exporting, or editing pixels), you MUST reject the request by returning:
  {"steps": [], "error": "Unsupported operation: <short explanation>"}
- Output valid JSON ONLY."""


def interpret_instruction(instruction: str) -> list[PipelineStep]:
    """Translate a natural-language instruction into validated PipelineStep objects using Groq."""
    cleaned = instruction.strip()
    if not cleaned:
        raise ValueError("Instruction cannot be empty.")

    api_key = (settings.groq_api_key or "").strip()
    if not api_key or api_key.startswith("PASTE_"):
        raise ValueError(
            "GROQ_API_KEY is not configured in backend/.env. "
            "Paste your Groq API key into backend/.env to enable pipeline interpretation."
        )

    payload = {
        "model": settings.groq_model,
        "temperature": 0,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": cleaned},
        ],
    }

    resp = requests.post(
        GROQ_CHAT_COMPLETIONS_URL,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        json=payload,
        timeout=30,
    )
    if not resp.ok:
        raise RuntimeError(f"Groq API error ({resp.status_code}): {resp.text}")

    content = resp.json()["choices"][0]["message"]["content"]
    try:
        raw = json.loads(content)
    except json.JSONDecodeError as exc:
        raise ValueError(f"LLM returned malformed JSON: {exc}") from exc

    try:
        plan = PipelinePlan.model_validate(raw)
    except ValidationError as exc:
        raise ValueError(f"LLM output failed strict PipelinePlan validation: {exc}") from exc

    if plan.error:
        raise ValueError(plan.error)

    if not plan.steps:
        raise ValueError("LLM produced an empty pipeline plan.")

    return plan.steps
