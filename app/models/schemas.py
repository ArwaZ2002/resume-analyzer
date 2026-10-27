from pydantic import BaseModel


class ResumeAnalysisResponse(BaseModel):
    extracted_text: str
    analysis: dict | None = None
    score: float | None = None


class MatchAnalyzeResponse(BaseModel):
    overall_match: int | None = None
    verdict: str | None = None
    sub_scores: dict | None = None
    matched_skills: list[str] | None = None
    missing_skills: list[str] | None = None
    keyword_gaps: list[str] | None = None
    cv_improvements: list[dict] | None = None
    roadmap: list[dict] | None = None
    contact: dict | None = None
    candidate: dict | None = None


class MatchReportRequest(BaseModel):
    analysis: dict
    contact: dict | None = None
    candidate: dict | None = None


class MatchRoadmapRequest(BaseModel):
    analysis: dict
    contact: dict | None = None
    candidate: dict | None = None
