ANALYSIS_PROMPT = """Analyze the following resume and return a JSON object with the following structure:

{{
    "name": "candidate name or null",
    "email": "email or null",
    "phone": "phone number or null",
    "skills": ["list", "of", "skills"],
    "experience": [
        {{
            "title": "job title",
            "company": "company name",
            "duration": "duration",
            "summary": "brief summary"
        }}
    ],
    "education": [
        {{
            "degree": "degree",
            "institution": "school name",
            "year": "year"
        }}
    ],
    "years_of_experience": "estimated years or null",
    "strengths": ["list", "of", "strengths"],
    "weaknesses": ["list", "of", "weaknesses"],
    "suggestions": ["list", "of", "improvement", "suggestions"],
    "overall_score": 0-100
}}

Resume text:
{resume_text}

Return ONLY the JSON object, no other text."""
