from fastapi import APIRouter, HTTPException

from app.config import settings
from app.schemas.chat import ChatRequest
from app.workflows.job_workflow import career_graph

router = APIRouter(prefix="/chat", tags=["Career Chat"])


@router.post("")
def chat(body: ChatRequest):
    if not settings.groq_api_key:
        raise HTTPException(status_code=503, detail="GROQ_API_KEY is missing in .env")

    roles = {"user": "human", "assistant": "ai"}

    try:
        result = career_graph.invoke(
            {
                "message": body.message,
                "history": [(roles[m.role], m.content) for m in body.history],
                "job_description": body.job_description,
                "category": "",
                "context": "",
                "reply": "",
            }
        )
    except Exception as error:
        print(f"Chat error: {error}")
        raise HTTPException(status_code=502, detail="Chat failed. Check the terminal")

    return {"category": result["category"], "reply": result["reply"]}