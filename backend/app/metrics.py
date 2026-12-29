from prometheus_client import Counter, Histogram

AI_REQUESTS_TOTAL = Counter(
    "penny_ai_requests_total",
    "Total number of AI summarize requests",
    ["model", "status"],
)

AI_TOKENS_TOTAL = Counter(
    "penny_ai_tokens_total",
    "Total LLM tokens consumed by AI summarize requests",
    ["model"],
)

AI_LATENCY_SECONDS = Histogram(
    "penny_ai_latency_seconds",
    "Latency of Gemini summarize API calls in seconds",
    ["model"],
    buckets=(0.25, 0.5, 1.0, 2.0, 5.0, 10.0, 20.0),
)
