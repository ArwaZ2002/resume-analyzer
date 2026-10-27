import os
import json
import re
from dotenv import load_dotenv
from groq import Groq
from app.utils.prompts import ANALYSIS_PROMPT

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


def analyze_resume(text: str) -> dict:
    response = client.chat.completions.create(
        model="qwen/qwen3.8-27b",
        messages=[
            {"role": "system", "content": "You are an expert resume analyst. Return ONLY valid JSON."},
            {"role": "user", "content": ANALYSIS_PROMPT.format(resume_text=text)}
        ],
        temperature=0.3,
        max_tokens=2000,
    )

    result = response.choices[0].message.content.strip()

    # Remove thinking tags (Qwen models add these)
    result = re.sub(r'<thinking>[\s\S]*?</thinking>', '', result).strip()

    # Remove markdown code blocks if present
    result = re.sub(r'^```(?:json)?\s*', '', result)
    result = re.sub(r'\s*```$', '', result)
    result = result.strip()

    # Try direct parse first
    try:
        return json.loads(result)
    except json.JSONDecodeError:
        pass

    # Use raw_decode to stop at end of first JSON object
    decoder = json.JSONDecoder()
    try:
        obj, _ = decoder.raw_decode(result)
        return obj
    except (json.JSONDecodeError, ValueError):
        pass

    # Last resort: find first { ... } block carefully
    start = result.find('{')
    if start != -1:
        depth = 0
        for i in range(start, len(result)):
            if result[i] == '{':
                depth += 1
            elif result[i] == '}':
                depth -= 1
                if depth == 0:
                    try:
                        return json.loads(result[start:i+1])
                    except json.JSONDecodeError:
                        break
    raise ValueError("Could not parse JSON from model response")
