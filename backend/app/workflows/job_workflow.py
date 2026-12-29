import json
from typing import TypedDict

from langgraph.graph import END, START, StateGraph
from sqlalchemy import select

from app.agents import career_agent
from app.database.connection import SessionLocal
from app.database.models import Application, Resume


class CareerState(TypedDict):
    message: str
    history: list[tuple[str, str]]
    job_description: str
    category: str
    context: str
    reply: str


def classify_node(state: CareerState):
    return {"category": career_agent.classify(state["message"], state["history"])}


def resume_node(state: CareerState):
    with SessionLocal() as db:
        resume = db.scalars(select(Resume).order_by(Resume.id.desc()).limit(1)).first()

    context = f"RESUME: {json.dumps(resume.analysis)}" if resume else "No resume saved yet."
    if state["job_description"]:
        context += f"\n\nJOB DESCRIPTION: {state['job_description']}"
    return {"context": context}


def applications_node(state: CareerState):
    with SessionLocal() as db:
        rows = db.scalars(select(Application).order_by(Application.id.desc())).all()

    lines = [f"- {row.title} at {row.company}: {row.status}" for row in rows]
    return {"context": "APPLICATIONS:\n" + ("\n".join(lines) or "None saved yet.")}


def answer_node(state: CareerState):
    reply = career_agent.answer(state["message"], state["history"], state["context"])
    return {"reply": reply}


def choose_context(state: CareerState) -> str:
    if state["category"] in ("resume", "interview"):
        return "resume"
    if state["category"] == "applications":
        return "applications"
    return "answer"


builder = StateGraph(CareerState)
builder.add_node("classify", classify_node)
builder.add_node("resume", resume_node)
builder.add_node("applications", applications_node)
builder.add_node("answer", answer_node)

builder.add_edge(START, "classify")
builder.add_conditional_edges("classify", choose_context, ["resume", "applications", "answer"])
builder.add_edge("resume", "answer")
builder.add_edge("applications", "answer")
builder.add_edge("answer", END)

career_graph = builder.compile()