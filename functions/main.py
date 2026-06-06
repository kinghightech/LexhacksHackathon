import json
import os
from typing import Any

from firebase_admin import auth, initialize_app
from firebase_functions import https_fn
from openai import OpenAI

initialize_app()

MODEL_ID = "Jackrong/Qwen3.5-27B-Claude-4.6-Opus-Reasoning-Distilled"
MAX_MESSAGES = 20
MAX_TEXT_CHARS = 8000
MAX_IMAGE_BYTES = 4_000_000


def _json_response(payload: dict[str, Any], status: int = 200) -> https_fn.Response:
    return https_fn.Response(
        json.dumps(payload),
        status=status,
        headers={"Content-Type": "application/json"},
    )


def _verify_user(req: https_fn.Request) -> str:
    auth_header = req.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        raise ValueError("Missing Firebase ID token.")

    token = auth_header.removeprefix("Bearer ").strip()
    decoded = auth.verify_id_token(token)
    return decoded["uid"]


def _image_size_from_data_url(data_url: str) -> int:
    try:
        encoded = data_url.split(",", 1)[1]
    except IndexError:
        return MAX_IMAGE_BYTES + 1

    return (len(encoded) * 3) // 4


def _sanitize_content(content: Any, role: str) -> str | list[dict[str, Any]] | None:
    if isinstance(content, str):
        text = content.strip()
        return text[:MAX_TEXT_CHARS] if text else None

    if role != "user" or not isinstance(content, list):
        return None

    sanitized: list[dict[str, Any]] = []

    for part in content[:4]:
        if not isinstance(part, dict):
            continue

        if part.get("type") == "text":
            text = str(part.get("text", "")).strip()
            if text:
                sanitized.append({"type": "text", "text": text[:MAX_TEXT_CHARS]})

        if part.get("type") == "image_url":
            image_url = part.get("image_url")
            if not isinstance(image_url, dict):
                continue

            url = str(image_url.get("url", ""))
            is_data_image = url.startswith("data:image/")
            is_remote_image = url.startswith("https://")
            if is_data_image and _image_size_from_data_url(url) > MAX_IMAGE_BYTES:
                continue

            if is_data_image or is_remote_image:
                sanitized.append({"type": "image_url", "image_url": {"url": url}})

    return sanitized or None


def _sanitize_messages(messages: Any) -> list[dict[str, Any]]:
    if not isinstance(messages, list):
        return []

    sanitized: list[dict[str, Any]] = []

    for message in messages[-MAX_MESSAGES:]:
        if not isinstance(message, dict):
            continue

        role = message.get("role")
        if role not in {"user", "assistant"}:
            continue

        content = _sanitize_content(message.get("content"), role)
        if content:
            sanitized.append({"role": role, "content": content})

    return sanitized


@https_fn.on_request(
    region="us-central1",
    timeout_sec=90,
    max_instances=5,
)
def chat(req: https_fn.Request) -> https_fn.Response:
    if req.method != "POST":
        return _json_response({"error": "Use POST."}, status=405)

    try:
        _verify_user(req)
    except Exception:
        return _json_response({"error": "Sign in again to chat."}, status=401)

    body = req.get_json(silent=True) or {}
    messages = _sanitize_messages(body.get("messages"))

    if not messages or messages[-1]["role"] != "user":
        return _json_response({"error": "Send a message first."}, status=400)

    try:
        api_key = os.environ.get("FEATHERLESS_API_KEY")
        if not api_key:
            return _json_response(
                {"error": "The AI service is not configured yet."},
                status=500,
            )

        client = OpenAI(
            base_url="https://api.featherless.ai/v1",
            api_key=api_key,
        )
        response = client.chat.completions.create(
            model=MODEL_ID,
            messages=messages,
        )
        reply = response.choices[0].message.content or ""
        return _json_response({"reply": reply})
    except Exception:
        return _json_response(
            {"error": "The AI request failed. Try again in a moment."},
            status=502,
        )
