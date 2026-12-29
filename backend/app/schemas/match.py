from pydantic import BaseModel


class MatchAnalysis(BaseModel):
    matched_skills: list[str]
    missing_skills: list[str]
    summary: str
    suggestions: list[str]