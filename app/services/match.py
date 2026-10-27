import json
import re

from dotenv import load_dotenv
from groq import Groq

from app.utils.prompts import MATCH_DIRECT_PROMPT, MATCH_PROMPT

load_dotenv()

_client = None


def _get_client():
    global _client
    if _client is None:
        import os

        _client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    return _client


def _strip_thinking(result: str) -> str:
    result = re.sub(r"<thinking>[\s\S]*?</thinking>", "", result).strip()
    result = re.sub(r"^```(?:json)?\s*", "", result)
    result = re.sub(r"\s*```$", "", result)
    return result.strip()


def _parse_json(result: str) -> dict:
    result = _strip_thinking(result)

    try:
        return json.loads(result)
    except json.JSONDecodeError:
        pass

    decoder = json.JSONDecoder()
    try:
        obj, _ = decoder.raw_decode(result)
        return obj
    except (json.JSONDecodeError, ValueError):
        pass

    start = result.find("{")
    if start != -1:
        depth = 0
        for i in range(start, len(result)):
            if result[i] == "{":
                depth += 1
            elif result[i] == "}":
                depth -= 1
                if depth == 0:
                    try:
                        return json.loads(result[start:i + 1])
                    except json.JSONDecodeError:
                        break
    raise ValueError("Could not parse JSON from match response")


def match_cv_to_job(cv_profile: dict, job_description: str) -> dict:
    """Compare an extracted CV profile against a job description.

    Returns a dict with overall_match, verdict, sub_scores, matched/missing
    skills, keyword gaps, CV improvement actions, and a learning roadmap.
    """
    client = _get_client()
    response = client.chat.completions.create(
        model="qwen/qwen3.8-27b",
        messages=[
            {
                "role": "system",
                "content": "You are an expert career advisor. Return ONLY valid JSON.",
            },
            {
                "role": "user",
                "content": MATCH_PROMPT.format(
                    cv_profile=json.dumps(cv_profile, ensure_ascii=False),
                    job_description=job_description,
                ),
            },
        ],
        temperature=0.3,
        max_tokens=2500,
    )

    result = response.choices[0].message.content.strip()
    return _parse_json(result)


def match_cv_direct(resume_text: str, job_description: str) -> dict:
    """Parse the CV and match it against a job description in a single LLM call.

    Returns a dict containing contact info, candidate profile, overall_match,
    verdict, sub_scores, matched/missing skills, keyword gaps, CV improvements,
    and a learning roadmap.
    """
    client = _get_client()
    response = client.chat.completions.create(
        model="qwen/qwen3.8-27b",
        messages=[
            {
                "role": "system",
                "content": "You are an expert career advisor. Return ONLY valid JSON.",
            },
            {
                "role": "user",
                "content": MATCH_DIRECT_PROMPT.format(
                    resume_text=resume_text,
                    job_description=job_description,
                ),
            },
        ],
        temperature=0.3,
        max_tokens=3000,
    )

    result = response.choices[0].message.content.strip()
    return _parse_json(result)