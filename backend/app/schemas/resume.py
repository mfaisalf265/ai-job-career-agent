from pydantic import BaseModel


class Education(BaseModel):
    degree: str
    institute: str
    duration: str


class Experience(BaseModel):
    title: str
    company: str
    duration: str
    highlights: list[str]


class Project(BaseModel):
    name: str
    technologies: list[str]
    summary: str


class ResumeAnalysis(BaseModel):
    skills: list[str]
    education: list[Education]
    experience: list[Experience]
    projects: list[Project]