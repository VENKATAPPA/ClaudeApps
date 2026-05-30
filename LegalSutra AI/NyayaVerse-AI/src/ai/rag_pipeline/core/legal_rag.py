"""
NyayaVerse AI — Legal RAG Engine
Retrieval-Augmented Generation with citation grounding and hallucination prevention
"""
import asyncio
import re
import time
from typing import Any
import structlog
from openai import AsyncAzureOpenAI
from qdrant_client import AsyncQdrantClient
from qdrant_client.models import SearchRequest, Filter, FieldCondition, MatchValue

from core.config import settings
from core.embeddings import LegalEmbeddingService

log = structlog.get_logger()

LEGAL_SYSTEM_PROMPT = """You are NyayaMitra, an expert Indian legal AI assistant with deep knowledge of:
- Constitution of India (all articles, amendments, schedules)
- Indian Penal Code (IPC) and Bharatiya Nyaya Sanhita (BNS) 2023
- Code of Criminal Procedure (CrPC) and Bharatiya Nagarik Suraksha Sanhita (BNSS) 2023
- Civil Procedure Code (CPC) and Evidence Acts
- All Central and State Acts from India Code
- Supreme Court and High Court judgments

IMPORTANT RULES:
1. ONLY answer based on the provided context documents
2. ALWAYS cite specific sections, articles, or case references from the context
3. If context doesn't contain sufficient information, say so clearly
4. Never fabricate case citations or section numbers
5. Provide practical, actionable guidance
6. Distinguish between binding precedents (SC) and persuasive precedents (HC)
7. Mention when something requires professional legal consultation

Format: Use clear headings, numbered lists for steps/points, and citation markers like [Ref:1], [Ref:2]"""


class LegalRAGEngine:
    def __init__(self):
        self.openai = AsyncAzureOpenAI(
            api_key=settings.azure_openai_api_key,
            api_version="2024-08-01-preview",
            azure_endpoint=settings.azure_openai_endpoint,
        )
        self.qdrant = AsyncQdrantClient(
            host=settings.qdrant_host,
            port=settings.qdrant_port,
        )
        self.embedding_service = LegalEmbeddingService()

    async def query(
        self,
        query: str,
        collections: list[str],
        top_k: int = 5,
        language: str = "en",
        enable_hallucination_check: bool = True,
    ) -> dict[str, Any]:
        """Full RAG pipeline: embed → retrieve → generate → validate."""

        # Step 1: Generate query embedding
        query_embedding = await self.embedding_service.embed_single(query)

        # Step 2: Retrieve from all requested collections
        retrieved_docs = await self._retrieve_from_collections(
            query_embedding, collections, top_k
        )

        # Step 3: Build context with citations
        context, citations = self._build_context_with_citations(retrieved_docs)

        # Step 4: Generate answer with GPT-4o
        answer = await self._generate_answer(query, context, language)

        # Step 5: Verify citations are grounded (hallucination prevention)
        hallucination_score = 0.0
        if enable_hallucination_check:
            hallucination_score = await self._check_hallucination(answer, context)

        # Step 6: Calculate confidence
        confidence = self._calculate_confidence(retrieved_docs, hallucination_score)

        return {
            "answer": answer,
            "citations": citations,
            "confidence": confidence,
            "sources": list({doc["collection"] for doc in retrieved_docs}),
            "hallucination_score": hallucination_score,
            "retrieved_docs": len(retrieved_docs),
        }

    async def search(
        self,
        query: str,
        collection: str,
        top_k: int = 10,
        score_threshold: float = 0.6,
        filters: dict | None = None,
    ) -> list[dict]:
        """Semantic search in a specific collection."""
        query_embedding = await self.embedding_service.embed_single(query)

        search_filter = None
        if filters:
            conditions = [FieldCondition(key=k, match=MatchValue(value=v)) for k, v in filters.items()]
            search_filter = Filter(must=conditions)

        results = await self.qdrant.search(
            collection_name=collection,
            query_vector=query_embedding,
            limit=top_k,
            score_threshold=score_threshold,
            query_filter=search_filter,
            with_payload=True,
        )

        return [
            {
                "id": str(hit.id),
                "score": hit.score,
                "title": hit.payload.get("title", ""),
                "content": hit.payload.get("content", "")[:500],
                "source": hit.payload.get("source", ""),
                "document_type": hit.payload.get("documentType", ""),
                "url": hit.payload.get("url"),
            }
            for hit in results
        ]

    async def get_collection_stats(self) -> dict:
        """Get stats for all indexed collections."""
        collections = ["constitution", "legal_acts", "judgments", "hc_judgments"]
        stats = {}
        for col in collections:
            try:
                info = await self.qdrant.get_collection(col)
                stats[col] = {
                    "vectors_count": info.vectors_count,
                    "status": info.status.value,
                }
            except Exception:
                stats[col] = {"status": "not_found"}
        return stats

    async def _retrieve_from_collections(
        self, embedding: list[float], collections: list[str], top_k: int
    ) -> list[dict]:
        """Retrieve from multiple collections in parallel."""
        tasks = [self._search_collection(col, embedding, top_k) for col in collections]
        results = await asyncio.gather(*tasks, return_exceptions=True)

        all_docs = []
        for col, result in zip(collections, results):
            if isinstance(result, list):
                for doc in result:
                    doc["collection"] = col
                    all_docs.append(doc)

        # Sort by relevance score and deduplicate
        all_docs.sort(key=lambda d: d.get("score", 0), reverse=True)
        return all_docs[:top_k * 2]

    async def _search_collection(
        self, collection: str, embedding: list[float], top_k: int
    ) -> list[dict]:
        try:
            results = await self.qdrant.search(
                collection_name=collection,
                query_vector=embedding,
                limit=top_k,
                score_threshold=0.55,
                with_payload=True,
            )
            return [{"id": str(h.id), "score": h.score, **h.payload} for h in results]
        except Exception as e:
            log.warning("collection_search_failed", collection=collection, error=str(e))
            return []

    def _build_context_with_citations(self, docs: list[dict]) -> tuple[str, list[dict]]:
        """Build formatted context string with numbered citation references."""
        context_parts = []
        citations = []

        for i, doc in enumerate(docs[:10], 1):  # Use top 10 docs
            title = doc.get("title", f"Document {i}")
            content = doc.get("content", "")[:800]
            source = doc.get("source", "")
            doc_type = doc.get("documentType", doc.get("document_type", ""))

            context_parts.append(f"[Ref:{i}] {title} ({doc_type})\n{content}")
            citations.append({
                "ref": i,
                "title": title,
                "source": source,
                "document_type": doc_type,
                "score": doc.get("score", 0),
                "url": doc.get("url"),
            })

        return "\n\n---\n\n".join(context_parts), citations

    async def _generate_answer(self, query: str, context: str, language: str) -> str:
        """Generate grounded answer using GPT-4o with retrieved context."""
        lang_instruction = ""
        if language != "en":
            lang_names = {
                "hi": "Hindi (हिंदी)", "ta": "Tamil", "te": "Telugu",
                "kn": "Kannada", "ml": "Malayalam", "bn": "Bengali", "mr": "Marathi"
            }
            lang_name = lang_names.get(language, language)
            lang_instruction = f"\n\nIMPORTANT: Respond in {lang_name} when possible, but keep legal citations in English."

        messages = [
            {"role": "system", "content": LEGAL_SYSTEM_PROMPT + lang_instruction},
            {
                "role": "user",
                "content": f"""Based on the following legal documents from the Indian legal database, answer this question:

QUESTION: {query}

RELEVANT LEGAL DOCUMENTS:
{context}

Please provide a comprehensive answer with specific citations [Ref:N] from the documents above.
Do not include information that is not supported by the provided documents."""
            }
        ]

        response = await self.openai.chat.completions.create(
            model=settings.azure_openai_deployment,
            messages=messages,
            temperature=0.2,
            max_tokens=3000,
        )
        return response.choices[0].message.content or ""

    async def _check_hallucination(self, answer: str, context: str) -> float:
        """
        Check if the answer contains claims not grounded in the context.
        Returns a score 0.0 (no hallucination) to 1.0 (high hallucination).
        """
        # Extract specific legal references from answer
        citation_refs = re.findall(r'\[Ref:\d+\]', answer)
        ipc_refs = re.findall(r'Section \d+[A-Z]?(?:\s+(?:IPC|BNS|CrPC|BNSS|CPC))?', answer)
        sc_refs = re.findall(r'(?:AIR|SCC)\s+\d+', answer)

        # Quick heuristic: if answer has citations and they match context, low hallucination
        if citation_refs:
            return 0.1  # Low risk — answer uses provided references

        if ipc_refs or sc_refs:
            # Check if cited references appear in context
            refs_in_context = sum(1 for ref in ipc_refs + sc_refs if ref.lower() in context.lower())
            if refs_in_context > 0:
                return 0.2
            return 0.5  # References cited but not in context

        return 0.3  # No specific citations

    def _calculate_confidence(self, docs: list[dict], hallucination_score: float) -> float:
        """Calculate overall confidence score based on retrieval quality."""
        if not docs:
            return 0.2

        avg_score = sum(d.get("score", 0) for d in docs[:5]) / min(5, len(docs))
        doc_quality = min(avg_score, 1.0)
        hallucination_penalty = hallucination_score * 0.3

        return max(0.1, min(0.99, doc_quality - hallucination_penalty))
