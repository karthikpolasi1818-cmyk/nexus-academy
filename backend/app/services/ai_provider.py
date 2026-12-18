import os
import asyncio
import time

from pathlib import Path
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv(
    Path(__file__).resolve().parents[3] / ".env",
    override=False
)

API_KEY = os.getenv("GEMINI_API_KEY")

MODEL = os.getenv(
    "GEMINI_MODEL",
    "gemini-3.1-flash-lite"
)

if not API_KEY:
    raise RuntimeError("Gemini API key missing")

client = genai.Client(
    api_key=API_KEY,
    http_options=types.HttpOptions(timeout=120000)
)


def generate_sync(prompt, system, max_tokens, json_mode):

    start = time.perf_counter()

    print(f"Calling Gemini: {MODEL}", flush=True)

    config = types.GenerateContentConfig(
        system_instruction=system,
        max_output_tokens=max_tokens,
        temperature=0.3,
        response_mime_type=(
            "application/json" if json_mode else "text/plain"
        )
    )

    response = client.models.generate_content(
        model=MODEL,
        contents=prompt,
        config=config
    )

    if not response.text:
        raise RuntimeError("Gemini returned empty content")

    elapsed = round(time.perf_counter() - start, 2)

    print(f"Gemini completed in {elapsed}s", flush=True)

    return {
        "text": response.text,
        "model": MODEL,
        "provider": "gemini",
        "duration_seconds": elapsed,
        "finish_reason": (
            str(response.candidates[0].finish_reason)
            if response.candidates else ""
        )
    }


async def generate_ai(
    prompt: str,
    system: str = "You are an expert educational AI assistant.",
    max_tokens: int = 2048,
    json_mode: bool = False
):

    from app.api.ultimate import cloud_ai_budget
    await asyncio.to_thread(cloud_ai_budget)
    return await asyncio.to_thread(
        generate_sync,
        prompt,
        system,
        max_tokens,
        json_mode
    )
