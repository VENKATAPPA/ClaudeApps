"""
NyayaOne AI — RAG (Retrieval Augmented Generation) Service
AI Legal Research, Copilot, Document Intelligence
"""

from __future__ import annotations

import asyncio
import logging
from contextlib import asynccontextmanager
from typing import AsyncGenerator

import uvicorn
from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks, Security
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from prometheus_fastapi_instrumentator import Instrumentator

from app.config import settings
from app.dependencies import get_current_user, verify_tenant
from app.routers import copilot, research, summarizer, drafting
from app.services.rag_pipeline import RAGPipeline
from app.services.vector_store import AzureVectorStore
from app.services.azure_openai import AzureOpenAIService
from app.services.embedding import EmbeddingService

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator:
    """Initialize AI services on startup"""
    logger.info("Initializing NyayaOne AI RAG Service...")

    # Initialize vector store
    app.state.vector_store = AzureVectorStore(
        endpoint=settings.AZURE_SEARCH_ENDPOINT,
        api_key=settings.AZURE_SEARCH_KEY,
        index_name=settings.AZURE_SEARCH_INDEX,
    )

    # Initialize embedding service
    app.state.embedding_service = EmbeddingService(
        azure_endpoint=settings.AZURE_OPENAI_ENDPOINT,
        api_key=settings.AZURE_OPENAI_KEY,
        deployment=settings.EMBEDDING_DEPLOYMENT,
    )

    # Initialize Azure OpenAI
    app.state.llm_service = AzureOpenAIService(
        endpoint=settings.AZURE_OPENAI_ENDPOINT,
        api_key=settings.AZURE_OPENAI_KEY,
        deployment=settings.GPT4_DEPLOYMENT,
    )

    # Initialize RAG pipeline
    app.state.rag_pipeline = RAGPipeline(
        vector_store=app.state.vector_store,
        embedding_service=app.state.embedding_service,
        llm_service=app.state.llm_service,
    )

    logger.info("AI services initialized successfully")
    yield

    logger.info("Shutting down AI services...")


app = FastAPI(
    title="NyayaOne AI — RAG Intelligence Service",
    description="AI-powered Legal Research, Copilot, Document Analysis for Indian Legal Platform",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs" if settings.DEBUG else None,
)

# ─── Middleware ────────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware, minimum_size=1000)

# ─── OpenTelemetry & Prometheus ───────────────────────────────────────────────

FastAPIInstrumentor.instrument_app(app)
Instrumentator().instrument(app).expose(app)

# ─── Routers ──────────────────────────────────────────────────────────────────

app.include_router(copilot.router, prefix="/api/v1/copilot", tags=["AI Copilot"])
app.include_router(research.router, prefix="/api/v1/research", tags=["Legal Research"])
app.include_router(summarizer.router, prefix="/api/v1/summarize", tags=["Summarization"])
app.include_router(drafting.router, prefix="/api/v1/draft", tags=["Legal Drafting"])


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "nyayaone-rag-service", "version": "1.0.0"}


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8001,
        reload=settings.DEBUG,
        workers=4 if not settings.DEBUG else 1,
    )
