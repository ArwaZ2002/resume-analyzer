from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import StreamingResponse

from app.services.pdf_parser import extract_text_from_pdf
from app.services.match import match_cv_direct
from app.services.pdf_report import (
    generate_match_report_pdf,
    generate_roadmap_pdf,
)
from app.models.schemas import MatchAnalyzeResponse, MatchReportRequest, MatchRoadmapRequest

router = APIRouter()


@router.post("/analyze", response_model=MatchAnalyzeResponse)
async def match_cv_endpoint(file: UploadFile = File(...), job_description: str = Form(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted")

    if not job_description or not job_description.strip():
        raise HTTPException(status_code=400, detail="Job description is required")

    file_bytes = await file.read()
    extracted_text = extract_text_from_pdf(file_bytes)

    if not extracted_text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from PDF")

    try:
        match = match_cv_direct(extracted_text, job_description.strip())
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Job match failed: {str(e)}")

    return MatchAnalyzeResponse(
        overall_match=match.get("overall_match"),
        verdict=match.get("verdict"),
        sub_scores=match.get("sub_scores"),
        matched_skills=match.get("matched_skills"),
        missing_skills=match.get("missing_skills"),
        keyword_gaps=match.get("keyword_gaps"),
        cv_improvements=match.get("cv_improvements"),
        roadmap=match.get("roadmap"),
        contact=match.get("contact"),
        candidate=match.get("candidate"),
    )


@router.post("/report")
def match_report_endpoint(payload: MatchReportRequest):
    try:
        pdf_bytes = generate_match_report_pdf({"analysis": payload.analysis, "contact": payload.contact, "candidate": payload.candidate})
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate match report PDF: {str(e)}")

    return StreamingResponse(
        iter([pdf_bytes]),
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="match-report.pdf"'},
    )


@router.post("/roadmap")
def match_roadmap_endpoint(payload: MatchRoadmapRequest):
    try:
        pdf_bytes = generate_roadmap_pdf({"analysis": payload.analysis, "contact": payload.contact, "candidate": payload.candidate})
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate roadmap PDF: {str(e)}")

    return StreamingResponse(
        iter([pdf_bytes]),
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="roadmap.pdf"'},
    )