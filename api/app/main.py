import logging

try:
    import redis.asyncio as redis
except ImportError:  # pragma: no cover
    redis = None
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
try:
    from prometheus_fastapi_instrumentator import Instrumentator
except ImportError:  # pragma: no cover
    Instrumentator = None

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.exceptions import install_exception_handlers
from app.core.logging import setup_logging
from app.core.middleware import install_middlewares

settings = get_settings()
setup_logging()
logger = logging.getLogger(__name__)


class InMemoryRateStore:
    def __init__(self) -> None:
        self.values: dict[str, int] = {}

    async def incr(self, key: str) -> int:
        self.values[key] = self.values.get(key, 0) + 1
        return self.values[key]

    async def expire(self, key: str, ttl: int) -> None:
        _ = (key, ttl)

    async def close(self) -> None:
        return None


app = FastAPI(
    title="University Secure API",
    version="1.0.0",
    description="Secure enrollment and performance tracking backend",
    docs_url="/docs",
    openapi_url="/openapi.json",
)
app.include_router(api_router, prefix=settings.api_v1_prefix)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type", "X-Request-ID"],
)
install_middlewares(app)
install_exception_handlers(app)
if Instrumentator is not None:
    Instrumentator().instrument(app).expose(app, endpoint="/metrics")


@app.on_event("startup")
async def startup_event() -> None:
    try:
        if redis is None:
            raise RuntimeError("redis package not installed")
        app.state.redis = redis.from_url(settings.redis_url, encoding="utf-8", decode_responses=True)
        await app.state.redis.ping()
    except Exception:
        logger.warning("redis_unavailable_fallback_in_memory")
        app.state.redis = InMemoryRateStore()

    def _audit_logger(event: str, actor_id, target_type: str, details: str) -> None:
        logger.warning(
            "security_event",
            extra={
                "event": event,
                "actor_id": str(actor_id) if actor_id else None,
                "target_type": target_type,
                "details": details,
            },
        )

    app.state.audit_logger = _audit_logger


@app.on_event("shutdown")
async def shutdown_event() -> None:
    await app.state.redis.close()


@app.get("/health")
async def health() -> dict:
    return {"status": "ok"}
