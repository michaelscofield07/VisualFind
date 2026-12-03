from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str
    detection_confidence_threshold: float = 0.5
    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-20b"
    export_retention_hours: int = 24
    max_upload_bytes: int = 15 * 1024 * 1024
    cors_origins: str = "http://localhost:3000"

    class Config:
        env_file = ".env"


settings = Settings()
DETECTION_CONFIDENCE_THRESHOLD: float = settings.detection_confidence_threshold
EXPORT_RETENTION_HOURS: int = settings.export_retention_hours
MAX_UPLOAD_BYTES: int = settings.max_upload_bytes