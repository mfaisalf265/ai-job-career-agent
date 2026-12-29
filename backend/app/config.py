from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# Project root: ai-job-career-agent/
ROOT_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    app_name: str = "AI Job Search & Career Agent"
    frontend_url: str = "http://localhost:5173"
    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-20b"
    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/career_agent"
    jsearch_api_key: str = ""

    model_config = SettingsConfigDict(env_file=ROOT_DIR / ".env", extra="ignore")


settings = Settings()