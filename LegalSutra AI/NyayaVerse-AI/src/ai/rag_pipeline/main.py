"""
NyayaVerse AI — Legal RAG Pipeline Service
FastAPI service for legal document indexing, embedding, and retrieval-augmented generation
"""
from fastapi import FastAPI, HTTPException, UploadFile, File, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import structlog
from prometheus_fastapi_instrumentator import Instrumentator

from core.config import settings
from core.legal_rag import LegalRAGEngine
from core.embeddings import LegalEmbeddingService
from core.indexer import LegalDocumentIndexer

log = structlog.get_logger()

app = FastAPI(
    title="NyayaVerse AI — Legal RAG Pipeline",
    description="Retrieval-Augmented Generation engine for Indian legal documents",
    version="1.0.0",
    docs_url="/docs",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

Instrumentator().instrument(app).expose(app)

# Initialize services
rag_engine = LegalRAGEngine()
embedding_service = LegalEmbeddingService()
indexer = LegalDocumentIndexer()


# ── Request / Response Models ────────────────────────────────────────────────

class RAGQueryRequest(BaseModel):
    query: str = Field(..., min_length=3, max_length=2000)
    language: str = Field(default="en")
    top_k: int = Field(default=5, ge=1, le=20)
    collections: list[str] = Field(default=["constitution", "legal_acts", "judgments"])
    session_id: Optional[str] = None
    include_citations: bool = True
    enable_hallucination_check: bool = True


class RAGQueryResponse(BaseModel):
    answer: str
    citations: list[dict]
    confidence: float
    sources_used: list[str]
    hallucination_score: float
    processing_time_ms: int


class IndexDocumentRequest(BaseModel):
    document_id: str
    title: str
    content: str
    source: str
    document_type: str
    collection: str
    metadata: dict = {}


class EmbedTextRequest(BaseModel):
    texts: list[str] = Field(..., max_items=100)
    model: str = "legal-bert"


class SearchRequest(BaseModel):
    query: str
    collection: str
    top_k: int = 10
    score_threshold: float = 0.6
    filters: Optional[dict] = None


# ── Endpoints ────────────────────────────────────────────────────────────────

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "NyayaVerse Legal RAG Pipeline", "version": "1.0.0"}


@app.post("/api/v1/rag/query", response_model=RAGQueryResponse)
async def query_legal_knowledge(request: RAGQueryRequest):
    """
    Query the legal RAG system with a question.
    Returns AI-generated answer grounded in Indian legal documents with citations.
    """
    import time
    start = time.time()

    try:
        log.info("rag_query", query=request.query[:100], language=request.language)

        result = await rag_engine.query(
            query=request.query,
            collections=request.collections,
            top_k=request.top_k,
            language=request.language,
            enable_hallucination_check=request.enable_hallucination_check,
        )

        processing_ms = int((time.time() - start) * 1000)
        return RAGQueryResponse(
            answer=result["answer"],
            citations=result["citations"],
            confidence=result["confidence"],
            sources_used=result["sources"],
            hallucination_score=result.get("hallucination_score", 0.0),
            processing_time_ms=processing_ms,
        )
    except Exception as e:
        log.error("rag_query_error", error=str(e))
        raise HTTPException(status_code=500, detail=f"RAG query failed: {str(e)}")


@app.post("/api/v1/index/document")
async def index_document(request: IndexDocumentRequest, background_tasks: BackgroundTasks):
    """Index a legal document into the vector store."""
    background_tasks.add_task(indexer.index_document, request.dict())
    return {"status": "queued", "document_id": request.document_id}


@app.post("/api/v1/index/upload")
async def index_uploaded_document(
    file: UploadFile = File(...),
    collection: str = "judgments",
    document_type: str = "judgment",
    background_tasks: BackgroundTasks = None,
):
    """Upload and index a PDF or text document."""
    if file.content_type not in ["application/pdf", "text/plain"]:
        raise HTTPException(status_code=400, detail="Only PDF and text files are supported")

    content = await file.read()
    background_tasks.add_task(indexer.index_file, content, file.filename, collection, document_type)
    return {"status": "queued", "filename": file.filename}


@app.post("/api/v1/embed")
async def embed_texts(request: EmbedTextRequest):
    """Generate embeddings for a list of texts using Legal-BERT or OpenAI."""
    try:
        embeddings = await embedding_service.embed_batch(request.texts, model=request.model)
        return {"embeddings": embeddings, "model": request.model, "count": len(embeddings)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/search")
async def semantic_search(request: SearchRequest):
    """Perform semantic search across a legal document collection."""
    try:
        results = await rag_engine.search(
            query=request.query,
            collection=request.collection,
            top_k=request.top_k,
            score_threshold=request.score_threshold,
            filters=request.filters,
        )
        return {"results": results, "count": len(results)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/index/constitution")
async def index_constitution(background_tasks: BackgroundTasks):
    """Trigger full re-indexing of Constitution of India (Admin only)."""
    background_tasks.add_task(indexer.index_constitution)
    return {"status": "Constitution indexing started"}


@app.post("/api/v1/index/india-code")
async def index_india_code(background_tasks: BackgroundTasks):
    """Trigger indexing of India Code Acts."""
    background_tasks.add_task(indexer.index_india_code_acts)
    return {"status": "India Code indexing started"}


@app.get("/api/v1/collections")
async def list_collections():
    """List all indexed document collections with stats."""
    return await rag_engine.get_collection_stats()
