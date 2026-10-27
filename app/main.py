from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from dotenv import load_dotenv
import os

from app.routers import resume, match

load_dotenv()

app = FastAPI(
    title="AI Resume Analyzer",
    description="An API that analyzes resumes using an LLM",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume.router, prefix="/api/resume", tags=["resume"])
app.include_router(match.router, prefix="/api/match", tags=["match"])

frontend_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
sample_resume_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "test_resume.pdf")

app.mount("/static", StaticFiles(directory=frontend_dir), name="static")


@app.get("/")
def root():
    return FileResponse(os.path.join(frontend_dir, "index.html"))


@app.get("/sample-resume.pdf")
def sample_resume():
    return FileResponse(sample_resume_path, media_type="application/pdf", filename="sample_resume.pdf")
