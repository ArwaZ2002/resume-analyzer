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
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": "You are an expert resume analyst. Return ONLY valid JSON."},
            {"role": "user", "content": ANALYSIS_PROMPT.format(resume_text=text)}
        ],
        temperature=0.3,
        max_tokens=2000,
    )

    result = response.choices[0].message.content.strip()

    # Remove markdown code blocks if present
    if result.startswith("```"):
        result = re.sub(r'^```(?:json)?\s*', '', result)
        result = re.sub(r'\s*```$', '', result)

    try:
        return json.loads(result)
    except json.JSONDecodeError:
        # Try to find JSON object in the text
        json_match = re.search(r'\{[\s\S]*\}', result)
        if json_match:
            return json.loads(json_match.group())
        raise
