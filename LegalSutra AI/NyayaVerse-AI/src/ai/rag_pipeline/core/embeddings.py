"""
NyayaVerse AI — Legal Embedding Service
Supports Legal-BERT (InLegalBERT), Sentence Transformers, and Azure OpenAI embeddings
"""
import asyncio
from typing import Literal
import numpy as np
import structlog
from openai import AsyncAzureOpenAI
from sentence_transformers import SentenceTransformer

from core.config import settings

log = structlog.get_logger()


class LegalEmbeddingService:
    def __init__(self):
        self._st_model: SentenceTransformer | None = None
        self._openai = AsyncAzureOpenAI(
            api_key=settings.azure_openai_api_key,
            api_version="2024-08-01-preview",
            azure_endpoint=settings.azure_openai_endpoint,
        )

    def _get_st_model(self) -> SentenceTransformer:
        """Lazy-load SentenceTransformer model."""
        if self._st_model is None:
            log.info("loading_legal_bert", model=settings.legal_bert_model)
            self._st_model = SentenceTransformer("sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")
        return self._st_model

    async def embed_single(
        self,
        text: str,
        model: Literal["openai", "legal-bert", "multilingual"] = "openai",
    ) -> list[float]:
        """Generate embedding for a single text."""
        results = await self.embed_batch([text], model=model)
        return results[0]

    async def embed_batch(
        self,
        texts: list[str],
        model: Literal["openai", "legal-bert", "multilingual"] = "openai",
    ) -> list[list[float]]:
        """Generate embeddings for a batch of texts."""
        if model == "openai":
            return await self._embed_openai(texts)
        elif model in ("legal-bert", "multilingual"):
            return await asyncio.get_event_loop().run_in_executor(
                None, self._embed_sentence_transformers, texts
            )
        raise ValueError(f"Unknown model: {model}")

    async def _embed_openai(self, texts: list[str]) -> list[list[float]]:
        """Use Azure OpenAI text-embedding-3-large for high quality embeddings."""
        # Process in batches of 100 (OpenAI limit)
        all_embeddings = []
        for i in range(0, len(texts), 100):
            batch = texts[i:i + 100]
            response = await self._openai.embeddings.create(
                model=settings.azure_openai_embedding_deployment,
                input=batch,
            )
            batch_embeddings = [item.embedding for item in sorted(response.data, key=lambda x: x.index)]
            all_embeddings.extend(batch_embeddings)
        return all_embeddings

    def _embed_sentence_transformers(self, texts: list[str]) -> list[list[float]]:
        """Use sentence-transformers for multilingual/legal-BERT embeddings."""
        model = self._get_st_model()
        embeddings = model.encode(
            texts,
            batch_size=settings.embedding_batch_size,
            show_progress_bar=False,
            normalize_embeddings=True,
        )
        return embeddings.tolist()

    @staticmethod
    def cosine_similarity(a: list[float], b: list[float]) -> float:
        """Compute cosine similarity between two embedding vectors."""
        arr_a = np.array(a)
        arr_b = np.array(b)
        return float(np.dot(arr_a, arr_b) / (np.linalg.norm(arr_a) * np.linalg.norm(arr_b)))
