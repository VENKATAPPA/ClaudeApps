from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # Azure OpenAI
    azure_openai_endpoint: str = "https://your-resource.openai.azure.com/"
    azure_openai_api_key: str = "your-api-key"
    azure_openai_deployment: str = "gpt-4o"
    azure_openai_embedding_deployment: str = "text-embedding-3-large"

    # Qdrant
    qdrant_host: str = "localhost"
    qdrant_port: int = 6333

    # Redis
    redis_url: str = "redis://localhost:6379"

    # Azure Blob
    azure_blob_connection: str = ""
    azure_blob_container: str = "legal-documents"

    # HuggingFace / Legal-BERT
    legal_bert_model: str = "law-ai/InLegalBERT"
    embedding_batch_size: int = 32
    embedding_dimension: int = 768

    # App
    app_env: str = "development"
    log_level: str = "INFO"
    max_document_chunk_size: int = 512
    chunk_overlap: int = 64


settings = Settings()
