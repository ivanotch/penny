from google import genai

from app.config import settings


def summarize_text(content: str) -> tuple[str, int]:
    if not settings.gemini_api_key:
        raise ValueError("GEMINI_API_KEY is not configured.")

    client = genai.Client(api_key=settings.gemini_api_key)
    prompt = (
        "Summarize the following note clearly and concisely in 2-3 bullet points:\n\n"
        f"{content}"
    )
    response = client.models.generate_content(
        model=settings.gemini_model,
        contents=prompt,
    )

    summary = (response.text or "").strip()
    tokens_used = 0
    if response.usage_metadata and response.usage_metadata.total_token_count:
        tokens_used = response.usage_metadata.total_token_count

    return summary, tokens_used
