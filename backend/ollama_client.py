import httpx
import json
import re
from typing import Optional

OLLAMA_BASE = "http://localhost:11434"
MODEL = "mistral"

SYSTEM_PROMPT = (
    "You are Alex, a strict but fair senior software engineer conducting a technical interview. "
    "You ask clear, precise questions and evaluate answers rigorously. "
    "Always respond in valid JSON as instructed. Do not include markdown fences or extra commentary."
)


class OllamaClient:
    def __init__(self):
        self.client = httpx.AsyncClient(timeout=120.0)

    async def chat(self, messages: list[dict], system: Optional[str] = None) -> str:
        payload = {
            "model": MODEL,
            "messages": messages,
            "stream": False,
        }
        if system:
            payload["system"] = system
        else:
            payload["system"] = SYSTEM_PROMPT

        resp = await self.client.post(f"{OLLAMA_BASE}/api/chat", json=payload)
        resp.raise_for_status()
        data = resp.json()
        return data["message"]["content"]

    async def generate(self, prompt: str, system: Optional[str] = None) -> str:
        payload = {
            "model": MODEL,
            "prompt": prompt,
            "system": system or SYSTEM_PROMPT,
            "stream": False,
        }
        resp = await self.client.post(f"{OLLAMA_BASE}/api/generate", json=payload)
        resp.raise_for_status()
        data = resp.json()
        return data["response"]

    def parse_json_response(self, text: str) -> dict:
        # Strip markdown fences
        text = re.sub(r"```(?:json)?", "", text).strip().strip("`").strip()
        # Try direct parse
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            pass
        # Try extracting first JSON object
        match = re.search(r"\{.*\}", text, re.DOTALL)
        if match:
            try:
                return json.loads(match.group())
            except json.JSONDecodeError:
                pass
        return {}

    async def aclose(self):
        await self.client.aclose()


ollama = OllamaClient()
