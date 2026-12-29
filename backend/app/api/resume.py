from fastapi import APIRouter, Depends, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.agents.resume_agent import analyze_resume
from app.config import settings
from app.database.connection import get_db
from app.database.models import Resume
from app.tools.resume_parser import extract_text_from_pdf

router = APIRouter(prefix="/resume", tags=["Resume"])

MAX_SIZE = 5 * 1024 * 1024  # 5 MB


def read_resume_text(file: UploadFile) -> str:
    data = file.file.read(MAX_SIZE + 1)

    if len(data) > MAX_SIZE:
        raise HTTPException(status_code=413, detail="File must be 5 MB or smaller")

    if not data.startswith(b"%PDF"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    try:
        text = extract_text_from_pdf(data)
    except Exception:
        raise HTTPException(status_code=400, detail="Could not read this PDF")

    if not text:
        raise HTTPException(status_code=422, detail="No text found. The PDF may be a scanned image")

    return text


@router.post("/upload")
def upload_resume(file: UploadFile):
    text = read_resume_text(file)
    return {"filename": file.filename, "characters": len(text), "text": text}


@router.post("/analyze")
def analyze(file: UploadFile, db: Session = Depends(get_db)):
    if not settings.groq_api_key:
        raise HTTPException(status_code=503, detail="GROQ_API_KEY is missing in .env")

    text = read_resume_text(file)

    try:
        analysis = analyze_resume(text).model_dump()
    except Exception as error:
        print(f"Groq error: {error}")
        raise HTTPException(status_code=502, detail="AI analysis failed. Check the terminal")

    resume = Resume(filename=file.filename, analysis=analysis)
    db.add(resume)
    db.commit()

    return {"id": resume.id, "filename": resume.filename, **analysis}


@router.get("/latest")
def latest_resume(db: Session = Depends(get_db)):
    resume = db.scalars(select(Resume).order_by(Resume.id.desc()).limit(1)).first()

    if resume is None:
        raise HTTPException(status_code=404, detail="No resume saved yet")

    return {"id": resume.id, "filename": resume.filename, **resume.analysis}