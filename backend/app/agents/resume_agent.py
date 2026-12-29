from langchain_groq import ChatGroq

from app.config import settings
from app.schemas.resume import ResumeAnalysis

SYSTEM_PROMPT = (
    "You extract structured data from a resume. "
    "Use only information written in the resume. Never invent or guess. "
    "If something is missing, use an empty string or an empty list."
)


def analyze_resume(text: str) -> ResumeAnalysis:
    llm = ChatGroq(
        model=settings.groq_model,
        api_key=settings.groq_api_key,
        temperature=0,
    )
    structured_llm = llm.with_structured_output(ResumeAnalysis, method="json_schema")
    return structured_llm.invoke([("system", SYSTEM_PROMPT), ("human", text)])