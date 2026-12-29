import httpx

from app.config import settings

URL = "https://api.openwebninja.com/jsearch/search-v2"


def search_jobs(title: str, location: str, country: str, remote: bool, internship: bool) -> list[dict]:
    params = {
        "query": f"{title} jobs in {location}",
        "country": country,
        "num_pages": 1,
    }
    if remote:
        params["work_from_home"] = "true"
    if internship:
        params["employment_types"] = "INTERN"

    response = httpx.get(
        URL,
        params=params,
        headers={"x-api-key": settings.jsearch_api_key},
        timeout=30,
    )
    response.raise_for_status()

    data = response.json().get("data") or []
    jobs = data.get("jobs", []) if isinstance(data, dict) else data

    return [
        {
            "job_id": job.get("job_id"),
            "title": job.get("job_title"),
            "company": job.get("employer_name"),
            "location": job.get("job_location"),
            "remote": job.get("job_is_remote"),
            "posted": job.get("job_posted_at"),
            "apply_link": job.get("job_apply_link"),
            "description": job.get("job_description"),
        }
        for job in jobs
    ]