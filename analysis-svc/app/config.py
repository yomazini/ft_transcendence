from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    postgres_user: str = "ft_transcendence"
    postgres_password: str = ""
    postgres_db: str = "ft_transcendence"
    postgres_host: str = "postgres"
    postgres_port: int = 5432

    redis_host: str = "redis"
    redis_port: int = 6379
    queue_name: str = "analyze-job"
    events_channel: str = "job-events"

    embedding_model: str = "all-MiniLM-L6-v2"

    # RAG: fetch 20 candidates from pgv ; then rerank and keep the best 8
    rag_retrieval_k: int = 50
    rag_context_k: int = 15
    report_top_k: int = 30

    worker_concurrency: int = 3

    openrouter_api_key: str = ""
    openrouter_base_url: str = "https://openrouter.ai/api/v1"
    openrouter_model: str = "anthropic/claude-sonnet-5.5"
    openrouter_fallback_models: str = "google/gemma-4-26b-a4b-it"
    openrouter_reasoning_effort: str = "low"
    openrouter_timeout: float = 90.0


# One shared instnce
settings = Settings()
