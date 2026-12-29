from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "ResearchMate AI"

    DATABASE_URL: str

    GEMINI_API_KEY: str
    GEMINI_MODEL: str

    TAVILY_API_KEY: str

    DEBUG: bool = False

    # Authentication
    JWT_SECRET: str
    JWT_EXPIRE_MINUTES: int = 60 * 24 * 7
    COOKIE_SECURE: bool = False

    # Comma-separated list of allowed browser origins.
    CORS_ORIGINS: str = "http://localhost:3000"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()