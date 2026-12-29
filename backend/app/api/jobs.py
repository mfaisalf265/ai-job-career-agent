import httpx
from fastapi import APIRouter, Depends, Form, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.agents.matching_agent import match_job
from app.config import settings
from app.database.connection import get_db
from app.database.models import Resume
from app.tools.job_search import search_jobs
from app.tools.skill_analyzer import calculate_score

router = APIRouter(prefix="/jobs", tags=["Jobs"])


@router.get("/search")
def search(
    title: str,
    location: str = "Pakistan",
    country: str = "pk",
    remote: bool = False,
    internship: bool = False,
):
    if not settings.jsearch_api_key:
        raise HTTPException(status_code=503, detail="JSEARCH_API_KEY is missing in .env")

    try:
        jobs = search_jobs(title, location, country, remote, internship)
    except httpx.HTTPError as error:
        print(f"JSearch error: {error}")
        raise HTTPException(status_code=502, detail="Job search failed. Check the terminal")

    return {"count": len(jobs), "jobs": jobs}


@router.post("/match")
def match(
    job_title: str = Form(...),
    job_description: str = Form(...),
    db: Session = Depends(get_db),
):
    if not settings.groq_api_key:
        raise HTTPException(status_code=503, detail="GROQ_API_KEY is missing in .env")

    resume = db.scalars(select(Resume).order_by(Resume.id.desc()).limit(1)).first()

    if resume is None:
        raise HTTPException(status_code=404, detail="No resume saved. Use /resume/analyze first")

    try:
        result = match_job(resume.analysis, job_title, job_description)
    except Exception as error:
        print(f"Groq error: {error}")
        raise HTTPException(status_code=502, detail="Job matching failed. Check the terminal")

    score = calculate_score(result.matched_skills, result.missing_skills)

    return {"match_score": score, **result.model_dump()}