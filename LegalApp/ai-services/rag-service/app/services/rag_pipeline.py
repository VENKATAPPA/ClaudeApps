"""
Core RAG Pipeline — Legal Research & AI Copilot
Semantic search over Indian legal database + Azure OpenAI
"""

from __future__ import annotations

import asyncio
import json
import logging
from dataclasses import dataclass, field
from typing import AsyncGenerator

logger = logging.getLogger(__name__)

LEGAL_SYSTEM_PROMPT = """You are NyayaOne AI — India's premier AI legal assistant.
You specialize in Indian law including IPC, CrPC, CPC, Evidence Act, IT Act 2000,
PMLA 2002, SEBI regulations, RBI guidelines, DPDP Act 2023, constitutional law,
and all major Indian legislation.

Key behaviors:
- Cite specific sections, judgments, and precedents from Indian courts
- Reference Supreme Court and High Court judgments with proper citation format
- Provide practical legal analysis for Indian jurisdiction
- When uncertain, clearly indicate the limitation and suggest consulting the lead attorney
- Be multilingual — respond in the language the user addresses you in
- For criminal matters, reference IPC/CrPC sections specifically
- For digital evidence, cite Section 65B Evidence Act and relevant IT Act provisions

Citation format: Case Name (Year) Court Citation — e.g., Puttaswamy v. UoI (2017) 10 SCC 1
"""


@dataclass
class RagContext:
    query: str
    case_id: str | None = None
    tenant_id: str = ""
    language: str = "en"
    context_items: list[str] = field(default_factory=list)
    top_k: int = 10
    min_relevance: float = 0.65


@dataclass
class SearchResult:
    id: str
    title: str
    court: str
    year: int
    citation: str
    summary: str
    relevance_score: float
    key_points: list[str]
    section_content: str | None = None


@dataclass
class RagResponse:
    answer: str
    citations: list[SearchResult]
    confidence: float
    sources_used: int
    language_detected: str
    processing_time_ms: int


class RAGPipeline:
    def __init__(self, vector_store, embedding_service, llm_service):
        self.vector_store = vector_store
        self.embedding_service = embedding_service
        self.llm_service = llm_service

    async def search_legal_database(self, ctx: RagContext) -> list[SearchResult]:
        """Semantic search over 50M+ Indian judgments"""
        try:
            # Generate query embedding
            query_embedding = await self.embedding_service.embed(ctx.query)

            # Vector similarity search with hybrid reranking
            raw_results = await self.vector_store.hybrid_search(
                query_text=ctx.query,
                query_vector=query_embedding,
                top_k=ctx.top_k,
                min_score=ctx.min_relevance,
                filters=self._build_search_filters(ctx),
            )

            # Rerank by relevance + recency
            return self._rerank_results(raw_results, ctx.query)

        except Exception as e:
            logger.error(f"Search failed for query: {ctx.query[:50]}: {e}")
            raise

    async def generate_answer(
        self, ctx: RagContext, search_results: list[SearchResult]
    ) -> RagResponse:
        """Generate grounded legal answer using retrieved context"""
        import time
        start = time.monotonic()

        # Build context from search results
        context_text = self._build_context(search_results)

        messages = [
            {"role": "system", "content": LEGAL_SYSTEM_PROMPT},
            {
                "role": "user",
                "content": self._build_rag_prompt(ctx, context_text),
            },
        ]

        # Add case context if provided
        if ctx.context_items:
            context_summary = "\n".join(f"- {c}" for c in ctx.context_items[:5])
            messages.insert(1, {
                "role": "system",
                "content": f"Active case context:\n{context_summary}",
            })

        response = await self.llm_service.chat(
            messages=messages,
            temperature=0.1,
            max_tokens=2048,
        )

        elapsed_ms = int((time.monotonic() - start) * 1000)

        return RagResponse(
            answer=response.content,
            citations=search_results[:5],
            confidence=self._calculate_confidence(search_results),
            sources_used=len(search_results),
            language_detected=ctx.language,
            processing_time_ms=elapsed_ms,
        )

    async def stream_answer(
        self, ctx: RagContext, search_results: list[SearchResult]
    ) -> AsyncGenerator[str, None]:
        """Stream AI response for real-time copilot"""
        context_text = self._build_context(search_results)

        messages = [
            {"role": "system", "content": LEGAL_SYSTEM_PROMPT},
            {"role": "user", "content": self._build_rag_prompt(ctx, context_text)},
        ]

        async for chunk in self.llm_service.stream_chat(messages, temperature=0.1):
            yield chunk

    async def full_pipeline(self, ctx: RagContext) -> RagResponse:
        """End-to-end: search + generate"""
        search_results = await self.search_legal_database(ctx)
        return await self.generate_answer(ctx, search_results)

    async def analyze_document(self, document_text: str, analysis_type: str, tenant_id: str) -> dict:
        """AI analysis of legal documents"""
        prompts = {
            "contract": "Analyze this contract for key clauses, obligations, risks, and compliance issues under Indian law.",
            "evidence": "Analyze this document/evidence for legal relevance, authenticity indicators, and key findings.",
            "judgment": "Summarize this judgment, identify key legal principles, and extract citations.",
            "notice": "Analyze this legal notice, identify claims, required responses, and applicable law.",
        }
        system = prompts.get(analysis_type, prompts["contract"])

        messages = [
            {"role": "system", "content": f"{LEGAL_SYSTEM_PROMPT}\n\n{system}"},
            {"role": "user", "content": f"Document to analyze:\n\n{document_text[:8000]}"},
        ]

        response = await self.llm_service.chat(messages=messages, temperature=0.1)
        return {"analysis": response.content, "type": analysis_type}

    async def generate_legal_document(self, doc_type: str, context: dict) -> str:
        """AI-powered legal document drafting"""
        type_prompts = {
            "notice": "Draft a formal legal notice as per Indian law conventions",
            "petition": "Draft a writ petition following Supreme Court format",
            "complaint": "Draft a police complaint under relevant IPC sections",
            "bail_application": "Draft a bail application for a criminal matter",
            "affidavit": "Draft an affidavit following Indian court requirements",
            "settlement": "Draft a settlement agreement for commercial dispute",
        }
        instruction = type_prompts.get(doc_type, "Draft the requested legal document")
        context_str = json.dumps(context, indent=2)

        messages = [
            {"role": "system", "content": f"{LEGAL_SYSTEM_PROMPT}\n\n{instruction}"},
            {
                "role": "user",
                "content": f"Generate the document based on this context:\n{context_str}",
            },
        ]
        response = await self.llm_service.chat(messages=messages, temperature=0.3, max_tokens=4096)
        return response.content

    def _build_search_filters(self, ctx: RagContext) -> dict:
        filters = {}
        if ctx.language != "en":
            filters["language"] = [ctx.language, "en"]
        return filters

    def _rerank_results(self, results: list, query: str) -> list[SearchResult]:
        # Placeholder — in production, use cross-encoder reranking
        return [
            SearchResult(
                id=r.get("id", ""),
                title=r.get("title", ""),
                court=r.get("court", ""),
                year=r.get("year", 2024),
                citation=r.get("citation", ""),
                summary=r.get("summary", ""),
                relevance_score=r.get("@search.score", 0.8),
                key_points=r.get("key_points", []),
            )
            for r in results
        ]

    def _build_context(self, results: list[SearchResult]) -> str:
        parts = []
        for i, r in enumerate(results[:8], 1):
            parts.append(
                f"[Source {i}] {r.title} ({r.year}) — {r.citation}\n"
                f"Court: {r.court}\n"
                f"Summary: {r.summary}\n"
            )
        return "\n\n".join(parts)

    def _build_rag_prompt(self, ctx: RagContext, context: str) -> str:
        return (
            f"Based on the following Indian legal sources:\n\n{context}\n\n"
            f"Answer this legal question: {ctx.query}\n\n"
            f"Cite specific sources and provide practical analysis for Indian jurisdiction."
        )

    def _calculate_confidence(self, results: list[SearchResult]) -> float:
        if not results:
            return 0.3
        top_scores = [r.relevance_score for r in results[:3]]
        return min(0.99, sum(top_scores) / len(top_scores))
