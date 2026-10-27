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

MATCH_PROMPT = """You are an expert career advisor and technical recruiter. You are given a candidate's structured CV profile (extracted from their resume) and a job description.

Compare the two and return a JSON object with this exact structure:

{{
    "overall_match": 0-100,
    "verdict": "short label, e.g. Strong match / Good fit / Partial match / Weak match",
    "sub_scores": {{
        "skills": 0-100,
        "experience": 0-100,
        "education": 0-100,
        "keywords": 0-100
    }},
    "matched_skills": ["skills present in BOTH the CV and the JD"],
    "missing_skills": ["skills required by the JD but NOT present in the CV"],
    "keyword_gaps": ["important keywords, tools, or terms from the JD absent from the CV"],
    "cv_improvements": [
        {{
            "action": "concrete action the candidate should take on their CV",
            "reason": "why it matters for this job",
            "priority": "high | medium | low"
        }}
    ],
    "roadmap": [
        {{
            "skill": "name of a missing skill to learn",
            "priority": "high | medium | low",
            "resource": "name of a recommended learning resource",
            "resource_url": "a real, working URL for that resource (official docs, free course, or tutorial)",
            "estimated_time": "e.g. 2 weeks, 1 month"
        }}
    ]
}}

Guidance:
- overall_match should be a realistic, honest 0-100. Weight skills and experience most heavily.
- sub_scores breakdown: skills = technical skill overlap; experience = relevant role/level/domain match; education = degree/field match; keywords = presence of JD terminology in the CV.
- missing_skills and keyword_gaps must be derived strictly from the JD, not invented.
- cv_improvements should be actionable: add a missing skill, reword a bullet to mirror the JD, add a quantifiable result, etc.
- roadmap should cover the most important missing_skills, ordered by priority, with a concrete resource and a realistic time estimate. Include at most 8 items.
- Return ONLY the JSON object, no other text.

CV profile:
{cv_profile}

Job description:
{job_description}
"""

MATCH_DIRECT_PROMPT = """You are an expert career advisor and technical recruiter. You are given a candidate's raw resume text and a job description.

First, extract the candidate's contact info and profile from the resume. Then compare the candidate against the job description and return a JSON object with this exact structure:

{{
    "contact": {{
        "name": "candidate name or null",
        "email": "email or null",
        "phone": "phone number or null"
    }},
    "candidate": {{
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
        "years_of_experience": "estimated years or null"
    }},
    "overall_match": 0-100,
    "verdict": "short label, e.g. Strong match / Good fit / Partial match / Weak match",
    "sub_scores": {{
        "skills": 0-100,
        "experience": 0-100,
        "education": 0-100,
        "keywords": 0-100
    }},
    "matched_skills": ["skills present in BOTH the CV and the JD"],
    "missing_skills": ["skills required by the JD but NOT present in the CV"],
    "keyword_gaps": ["important keywords, tools, or terms from the JD absent from the CV"],
    "cv_improvements": [
        {{
            "action": "concrete action the candidate should take on their CV",
            "reason": "why it matters for this job",
            "priority": "high | medium | low"
        }}
    ],
    "roadmap": [
        {{
            "skill": "name of a missing skill to learn",
            "priority": "high | medium | low",
            "resource": "name of a recommended learning resource",
            "resource_url": "a real, working URL for that resource (official docs, free course, or tutorial)",
            "estimated_time": "e.g. 2 weeks, 1 month"
        }}
    ]
}}

Guidance:
- Extract contact info accurately from the resume text.
- overall_match should be a realistic, honest 0-100. Weight skills and experience most heavily.
- sub_scores breakdown: skills = technical skill overlap; experience = relevant role/level/domain match; education = degree/field match; keywords = presence of JD terminology in the CV.
- missing_skills and keyword_gaps must be derived strictly from the JD, not invented.
- cv_improvements should be actionable: add a missing skill, reword a bullet to mirror the JD, add a quantifiable result, etc.
- roadmap should cover the most important missing_skills, ordered by priority, with a concrete resource and a realistic time estimate. Include at most 8 items.
- Return ONLY the JSON object, no other text.

Resume text:
{resume_text}

Job description:
{job_description}
"""
