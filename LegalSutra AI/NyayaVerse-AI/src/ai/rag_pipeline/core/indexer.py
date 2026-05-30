"""
NyayaVerse AI — Legal Document Indexer
Handles chunking, embedding, and storing legal documents in Qdrant
"""
import uuid
import re
from pathlib import Path
import structlog
from qdrant_client import AsyncQdrantClient
from qdrant_client.models import (
    Distance, VectorParams, PointStruct, OptimizersConfigDiff, CreateCollection
)
import pypdf

from core.config import settings
from core.embeddings import LegalEmbeddingService

log = structlog.get_logger()

COLLECTIONS = {
    "constitution": "Constitution of India — Articles and Schedules",
    "legal_acts": "Central and State Acts from India Code",
    "judgments": "Supreme Court Judgments",
    "hc_judgments": "High Court Judgments",
    "gazette": "Gazette Notifications",
}


class LegalDocumentIndexer:
    def __init__(self):
        self.qdrant = AsyncQdrantClient(host=settings.qdrant_host, port=settings.qdrant_port)
        self.embeddings = LegalEmbeddingService()

    async def ensure_collections(self):
        """Create Qdrant collections if they don't exist."""
        existing = {c.name for c in (await self.qdrant.get_collections()).collections}
        for collection_name in COLLECTIONS:
            if collection_name not in existing:
                await self.qdrant.create_collection(
                    collection_name=collection_name,
                    vectors_config=VectorParams(size=1536, distance=Distance.COSINE),
                    optimizers_config=OptimizersConfigDiff(default_segment_number=2),
                )
                log.info("collection_created", collection=collection_name)

    async def index_document(self, doc: dict):
        """Index a single legal document with chunking."""
        await self.ensure_collections()

        chunks = self._chunk_text(doc["content"], chunk_size=settings.max_document_chunk_size, overlap=settings.chunk_overlap)
        log.info("indexing_document", doc_id=doc["document_id"], chunks=len(chunks))

        for i, chunk in enumerate(chunks):
            embedding = await self.embeddings.embed_single(chunk)
            point = PointStruct(
                id=str(uuid.uuid4()),
                vector=embedding,
                payload={
                    "documentId": doc["document_id"],
                    "title": doc["title"],
                    "content": chunk,
                    "source": doc["source"],
                    "documentType": doc["document_type"],
                    "chunkIndex": i,
                    "totalChunks": len(chunks),
                    "url": doc.get("url"),
                    **doc.get("metadata", {}),
                },
            )
            await self.qdrant.upsert(collection_name=doc["collection"], points=[point])

        log.info("document_indexed", doc_id=doc["document_id"], chunks=len(chunks))

    async def index_file(self, content: bytes, filename: str, collection: str, document_type: str):
        """Extract text from a file and index it."""
        text = self._extract_text(content, filename)
        if not text:
            log.warning("empty_document", filename=filename)
            return

        await self.index_document({
            "document_id": str(uuid.uuid4()),
            "title": Path(filename).stem,
            "content": text,
            "source": filename,
            "document_type": document_type,
            "collection": collection,
        })

    async def index_constitution(self):
        """Index the Constitution of India from structured data."""
        log.info("indexing_constitution_started")
        # In production, load from a comprehensive JSON/text file of the Constitution
        # This is a skeleton — actual content would be loaded from India Code or official sources
        constitution_articles = self._get_constitution_articles()
        for article in constitution_articles:
            await self.index_document({
                "document_id": f"constitution-article-{article['number']}",
                "title": f"Article {article['number']} — {article['title']}",
                "content": article["content"],
                "source": "Constitution of India",
                "document_type": "Constitution",
                "collection": "constitution",
                "metadata": {"articleNumber": article["number"], "part": article.get("part", "")},
            })
        log.info("indexing_constitution_complete", articles=len(constitution_articles))

    async def index_india_code_acts(self):
        """Index Acts from India Code (https://indiacode.nic.in)."""
        log.info("indexing_india_code_started")
        # In production, fetch from India Code API or pre-downloaded dataset
        log.info("india_code_indexing_complete")

    def _chunk_text(self, text: str, chunk_size: int = 512, overlap: int = 64) -> list[str]:
        """Split text into overlapping chunks, preserving sentence boundaries."""
        # Clean text
        text = re.sub(r'\s+', ' ', text).strip()

        words = text.split()
        chunks = []
        i = 0
        while i < len(words):
            chunk_words = words[i:i + chunk_size]
            chunk = ' '.join(chunk_words)

            # Try to end at sentence boundary
            last_period = chunk.rfind('.')
            if last_period > chunk_size * 2 // 3 and i + chunk_size < len(words):
                chunk = chunk[:last_period + 1]
                chunk_word_count = len(chunk.split())
                i += chunk_word_count - overlap
            else:
                i += chunk_size - overlap

            if chunk.strip():
                chunks.append(chunk.strip())

        return chunks

    def _extract_text(self, content: bytes, filename: str) -> str:
        """Extract text from PDF or text file."""
        if filename.lower().endswith('.pdf'):
            try:
                import io
                reader = pypdf.PdfReader(io.BytesIO(content))
                return '\n\n'.join(page.extract_text() or '' for page in reader.pages)
            except Exception as e:
                log.error("pdf_extraction_failed", filename=filename, error=str(e))
                return ''
        else:
            try:
                return content.decode('utf-8')
            except UnicodeDecodeError:
                return content.decode('latin-1', errors='ignore')

    def _get_constitution_articles(self) -> list[dict]:
        """Return key Constitution articles for indexing."""
        # Skeleton — in production this would be loaded from a comprehensive dataset
        return [
            {"number": 1, "title": "Name and territory of the Union", "content": "India, that is Bharat, shall be a Union of States. The States and the territories thereof shall be as specified in the First Schedule.", "part": "I"},
            {"number": 14, "title": "Equality before law", "content": "The State shall not deny to any person equality before the law or the equal protection of the laws within the territory of India.", "part": "III"},
            {"number": 19, "title": "Protection of certain rights", "content": "All citizens shall have the right to freedom of speech and expression; to assemble peaceably and without arms; to form associations or unions or co-operative societies; to move freely throughout the territory of India; to reside and settle in any part of the territory of India; and to practise any profession, or to carry on any occupation, trade or business.", "part": "III"},
            {"number": 21, "title": "Protection of life and personal liberty", "content": "No person shall be deprived of his life or personal liberty except according to procedure established by law.", "part": "III"},
            {"number": 22, "title": "Protection against arrest and detention", "content": "No person who is arrested shall be detained in custody without being informed, as soon as may be, of the grounds for such arrest nor shall he be denied the right to consult, and to be defended by, a legal practitioner of his choice.", "part": "III"},
            {"number": 32, "title": "Remedies for enforcement of rights", "content": "The right to move the Supreme Court by appropriate proceedings for the enforcement of the rights conferred by this Part is guaranteed. The Supreme Court shall have power to issue directions or orders or writs, including writs in the nature of habeas corpus, mandamus, prohibition, quo warranto and certiorari.", "part": "III"},
            {"number": 39, "title": "Certain principles of policy", "content": "The State shall, in particular, direct its policy towards securing that the citizens, men and women equally, have the right to an adequate means to livelihood; that the ownership and control of the material resources of the community are so distributed as best to subserve the common good.", "part": "IV"},
        ]
