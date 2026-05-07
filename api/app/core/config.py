from functools import lru_cache
from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "university-secure-api"
    environment: str = "development"
    debug: bool = False
    api_v1_prefix: str = "/api/v1"
    secret_key: str = "dev-not-for-production-change"
    access_token_expire_minutes: int = 15
    refresh_token_expire_minutes: int = 10080
    algorithm: str = "HS256"
    database_url: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/university"
    redis_url: str = "redis://localhost:6379/0"
    allowed_origins: List[str] = []
    failed_login_limit: int = 5
    account_lock_minutes: int = 15
    requests_per_minute: int = 60

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=False)

    @field_validator("allowed_origins", mode="before")
    @classmethod
    def split_origins(cls, value: str | List[str]) -> List[str]:
        if isinstance(value, str):
            return [item.strip() for item in value.split(",") if item.strip()]
        return value


@lru_cache
def get_settings() -> Settings:
    return Settings()
