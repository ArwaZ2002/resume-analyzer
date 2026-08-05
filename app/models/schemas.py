from pydantic import BaseModel


class ResumeAnalysisResponse(BaseModel):
    extracted_text: str
    analysis: dict | None = None
    score: float | None = None
