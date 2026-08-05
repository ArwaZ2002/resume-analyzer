# AI Resume Analyzer

An AI-powered resume analysis tool that extracts text from PDF resumes and provides structured feedback using Groq's LLM API.

## Features

- **PDF Text Extraction** - Upload any PDF resume and extract text using pdfplumber
- **AI-Powered Analysis** - Get detailed feedback powered by Llama 3.3 via Groq API
- **Structured Output** - Receive organized results including:
  - Contact information (name, email, phone)
  - Skills identification
  - Work experience breakdown
  - Education history
  - Strengths and weaknesses
  - Improvement suggestions
  - Overall score (0-100)
- **Clean Web Interface** - Simple, responsive UI with drag-and-drop upload

## Tech Stack

- **Backend:** FastAPI, Python
- **AI:** Groq API (Llama 3.3 70B)
- **PDF Parsing:** pdfplumber
- **Frontend:** HTML, CSS, JavaScript

## Quick Start

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/resume-analyzer.git
cd resume-analyzer
```

2. Create virtual environment and install dependencies:
```bash
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

3. Set up your API key:
```bash
cp .env.example .env
# Edit .env and add your Groq API key
```

4. Run the application:
```bash
uvicorn app.main:app --reload
```

5. Open http://localhost:8000 and upload a resume

## API Usage

```bash
curl -X POST http://localhost:8000/api/resume/analyze \
  -F "file=@resume.pdf"
```

Response:
```json
{
  "extracted_text": "...",
  "analysis": {
    "name": "John Smith",
    "skills": ["Python", "JavaScript", ...],
    "overall_score": 85
  },
  "score": 85
}
```

## License

MIT
