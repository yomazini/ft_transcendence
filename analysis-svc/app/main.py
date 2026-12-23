import asyncio
import json
import logging
import os
import time
from contextlib import asynccontextmanager

import hvac
from fastapi import FastAPI, HTTPException, Response
from prometheus_client import CONTENT_TYPE_LATEST, generate_latest
from pydantic import BaseModel

from .canvas import build_rag_prompt
from .config import settings
from .database import close_pool, get_job, search_comments_by_vector
from .embeddings import generate_embedding
from .events import close_redis
from .llm import LLMError, call_openrouter_text
from .metrics import http_duration, http_requests
from .ranking import rerank_for_rag
from .worker import start_worker, stop_worker

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("analysis-svc")


def _read_vault_login() -> dict:
    with open("/run/vault/login.json") as f:
        return json.load(f)


@asynccontextmanager
async def lifespan(app: FastAPI):
    creds = await asyncio.to_thread(_read_vault_login)
    vault_url = os.getenv("VAULT_ADDR", "http://vault:8200")
    client = hvac.Client(url=vault_url)
    client.auth.approle.login(role_id=creds["role_id"], secret_id=creds["secret_id"])
    db = client.secrets.kv.v2.read_secret_version(
        path="database", mount_point="secret"
    )["data"]["data"]
    ai = client.secrets.kv.v2.read_secret_version(
        path="analysis-svc", mount_point="secret"
    )["data"]["data"]
    if not db.get("password") or not ai.get("openrouter_api_key"):
        raise RuntimeError(
            "Missing database.password or analysis-svc.openrouter_api_key in Vault"
        )
    settings.postgres_password = db["password"]
    settings.openrouter_api_key = ai["openrouter_api_key"]
    logger.info("Loaded secrets from Vault")

    try:
        await start_worker()
    except Exception as e:  # noqa: BLE001 - worker start is best-effort
        logger.warning("BullMQ worker failed to start: %s", e)
    from .embeddings import warmup

    await asyncio.to_thread(warmup)
    yield
    await stop_worker()
    await close_redis()
    await close_pool()


app = FastAPI(title="analysis-svc", version="0.2.0", lifespan=lifespan)


@app.get("/metrics")
def metrics():
    return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)


@app.middleware("http")
async def metrics_middleware(request, call_next):
    if request.url.path == "/metrics":
        return await call_next(request)
    start = time.perf_counter()
    response = await call_next(request)
    route = request.scope.get("route")
    path = getattr(route, "path", request.url.path)
    labels = {"method": request.method, "route": path}
    http_requests.labels(
        method=request.method, route=path, status=str(response.status_code)
    ).inc()
    http_duration.labels(**labels).observe(time.perf_counter() - start)
    return response


class HealthResponse(BaseModel):
    status: str
    service: str


class RagQueryRequest(BaseModel):
    job_id: str
    query: str


class CommentCitation(BaseModel):
    id: str
    job_id: str
    text: str
    author: str
    upvotes: int
    sentiment_score: float | None = None
    created_at: str | None = None
    permalink: str | None = None


class RagQueryResponse(BaseModel):
    answer: str
    citations: list[CommentCitation]


@app.get("/health", response_model=HealthResponse)
async def health():
    return {"status": "ok", "service": "analysis-svc"}


# for sake of sep testing  ==>  https://github.com/yomazini/ft_transcendence/blob/f739f7761d46d253274bea5bc627055a4c8a04fd/analysis-svc/app/main.py


@app.post("/rag/query", response_model=RagQueryResponse)
async def query_rag(payload: RagQueryRequest):
    if not payload.query.strip():
        raise HTTPException(status_code=422, detail="Question cannot be blank")

    job = await get_job(payload.job_id)
    if not job:
        raise HTTPException(status_code=404, detail=f"Job {payload.job_id} not found")

    try:
        query_vec = await asyncio.to_thread(generate_embedding, payload.query)
    except Exception:
        logger.exception("RAG embedding failed for job %s", payload.job_id)
        raise HTTPException(status_code=503, detail="Embedding model unavailable")

    retrieval_k = settings.rag_retrieval_k
    context_k = min(settings.rag_context_k, retrieval_k)

    candidates = await search_comments_by_vector(
        payload.job_id, query_vec, limit=retrieval_k
    )
    if not candidates:
        raise HTTPException(
            status_code=404,
            detail=f"Target job vector data not found for job {payload.job_id}",
        )

    reranked = rerank_for_rag(candidates, top_k=context_k)
    prompt = build_rag_prompt(payload.query, reranked, job)
    try:
        answer = await call_openrouter_text(prompt, max_tokens=768, temperature=0.2)
    except LLMError as exc:
        logger.error("RAG LLM failed for job %s: %s", payload.job_id, exc)
        raise HTTPException(status_code=exc.status_code, detail=str(exc))

    citations = [
        CommentCitation(
            id=str(c["id"]),
            job_id=str(c["job_id"]),
            text=str(c["text"]),
            author=str(c["author"]),
            upvotes=int(c.get("upvotes", 0)),
            sentiment_score=(
                float(c["sentiment_score"])
                if c.get("sentiment_score") is not None
                else None
            ),
            created_at=str(c.get("created_at") or ""),
            permalink=c.get("permalink"),
        )
        for c in reranked
    ]

    return RagQueryResponse(answer=answer, citations=citations)
