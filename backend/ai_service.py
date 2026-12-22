import os
from pathlib import Path
from dotenv import load_dotenv

env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")


def generate_pre_alert_summary(
    emergency_code: str,
    category: str,
    severity: str,
    age: int | None,
    symptoms: str,
    required_resources: str,
    hospital_name: str,
    eta_minutes: int,
) -> str:
    """
    Uses Google Gemini to generate a concise, structured ER pre-alert summary
    strictly from authorized emergency fields without diagnosing or inventing data.
    """
    fallback = (
        f"PRE-ALERT [{emergency_code}] | {category} ({severity}) | "
        f"Age: {age if age is not None else 'Not provided'} | "
        f"Observed: {symptoms} | Prepare: {required_resources} | "
        f"Receiving: {hospital_name} | ETA: {eta_minutes} mins."
    )

    if not GEMINI_API_KEY:
        return fallback

    try:
        from google import genai

        client = genai.Client(api_key=GEMINI_API_KEY)
        prompt = (
            "You are an emergency hospital coordination assistant. Summarize the following authorized "
            "pre-alert data in 2 concise, structured sentences for the receiving emergency desk. "
            "Do NOT diagnose, prescribe treatment, or invent any missing information.\n\n"
            f"Emergency ID: {emergency_code}\n"
            f"Category: {category}\n"
            f"Severity: {severity}\n"
            f"Patient Age: {age if age is not None else 'Unknown'}\n"
            f"Observations: {symptoms}\n"
            f"Required Resources: {required_resources}\n"
            f"Receiving Hospital: {hospital_name}\n"
            f"Estimated Arrival: {eta_minutes} minutes"
        )
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
        )
        text = (response.text or "").strip()
        return text if text else fallback
    except Exception:
        return fallback


def generate_recommendation_insight(
    category: str,
    top_hospital_name: str,
    top_score: float,
    eta_minutes: int,
    rejected_hospital_name: str | None = None,
) -> str:
    """
    Provides a readable insight explaining why a hospital was recommended.
    """
    fallback = (
        f"{top_hospital_name} is recommended (Readiness Score {top_score}/100, ETA {eta_minutes} mins) "
        f"because all mandatory {category} resources are verified and available."
    )
    if rejected_hospital_name:
        fallback = (
            f"After {rejected_hospital_name} became unavailable, {top_hospital_name} was selected as the "
            f"next highest-readiness match (Score {top_score}/100, ETA {eta_minutes} mins)."
        )

    if not GEMINI_API_KEY:
        return fallback

    try:
        from google import genai

        client = genai.Client(api_key=GEMINI_API_KEY)
        prompt = (
            "Write 1 concise, factual sentence explaining this hospital recommendation for a dispatcher. "
            "Do not invent facts.\n"
            f"Category: {category}\n"
            f"Recommended Hospital: {top_hospital_name}\n"
            f"Readiness Score: {top_score}/100\n"
            f"ETA: {eta_minutes} minutes\n"
            f"Previous Unavailable Hospital: {rejected_hospital_name or 'None'}"
        )
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
        )
        text = (response.text or "").strip()
        return text if text else fallback
    except Exception:
        return fallback
