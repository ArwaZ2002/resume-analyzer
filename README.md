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
- **Job Match** - Upload a CV and paste a job description to get a match score (0-100), sub-scores (Skills, Experience, Education, Keywords), matched/missing skills, CV improvement suggestions, and a prioritized learning roadmap with resources

## Tech Stack

- **Backend:** FastAPI, Python
- **AI:** Groq API (Qwen 3.8 27B)
- **PDF Parsing:** pdfplumber
- **PDF Reports:** fpdf2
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

5. Open http://localhost:8000

### Job Match Demo

1. Click the **"Match to Job"** tab (this hides the Analyze button so you do one thing at a time).
2. Upload a PDF resume.
3. Paste a job description into the text box.
4. Click **"Match CV to Job"**.
5. View the match score, sub-scores, matched skills, missing skills, CV improvements, and learning roadmap.
6. Download **"Match Report PDF"** or **"Roadmap PDF"** (individual files).

## API Endpoints

### Resume Analysis
```bash
curl -X POST http://localhost:8000/api/resume/analyze \
  -F "file=@resume.pdf"
```

### Job Match
```bash
curl -X POST http://localhost:8000/api/match/analyze \
  -F "file=@resume.pdf" \
  -F "job_description=We are hiring a Senior Backend Engineer..."
```

### Download Match Report PDF
```bash
curl -X POST http://localhost:8000/api/match/report \
  -H "Content-Type: application/json" \
  -d '{"analysis": {...}, "contact": {...}, "candidate": {...}}' \
  --output match-report.pdf
```

### Download Roadmap PDF
```bash
curl -X POST http://localhost:8000/api/match/roadmap \
  -H "Content-Type: application/json" \
  -d '{"analysis": {...}, "contact": {...}, "candidate": {...}}' \
  --output roadmap.pdf
```

## License

MIT
