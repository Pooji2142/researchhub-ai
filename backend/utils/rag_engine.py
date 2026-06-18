import os
import pickle
import re
from collections import Counter
from typing import List, Dict

import faiss
import numpy as np

try:
    from sentence_transformers import SentenceTransformer
except Exception as exc:  # pragma: no cover - depends on environment
    SentenceTransformer = None
    _SENTENCE_TRANSFORMERS_IMPORT_ERROR = exc
else:
    _SENTENCE_TRANSFORMERS_IMPORT_ERROR = None


class RAGEngine:
    EMBEDDING_DIM = 384  # all-MiniLM-L6-v2 output dimension
    INDEX_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "faiss_indexes"))

    def __init__(self):
        self.model = None
        self._embedding_error = None

        if SentenceTransformer is not None:
            try:
                self.model = SentenceTransformer("all-MiniLM-L6-v2")
            except Exception as exc:
                self._embedding_error = str(exc)
        else:
            self._embedding_error = str(_SENTENCE_TRANSFORMERS_IMPORT_ERROR)

        self.indexes: Dict[int, faiss.IndexFlatL2] = {}
        self.chunk_maps: Dict[int, List[dict]] = {}

        os.makedirs(self.INDEX_DIR, exist_ok=True)
        self._load_all_persisted_indexes()

    # ------------------------------------------------------------------ #
    # Public API                                                           #
    # ------------------------------------------------------------------ #

    def add_chunks(self, workspace_id: int, chunks: List[Dict]) -> None:
        """
        chunks: list of dicts with keys:
            text, paper_id, paper_title, authors, source_website, source_type
        """
        index = self._get_or_create_index(workspace_id)

        if self.model is None:
            # Fallback mode: keep the document chunks available for lexical search
            # even when the embedding model cannot be loaded.
            self.chunk_maps[workspace_id].extend(chunks)
            self._persist_index(workspace_id)
            return

        texts = [c["text"] for c in chunks]
        embeddings = self.model.encode(texts, convert_to_numpy=True).astype("float32")
        index.add(embeddings)
        self.chunk_maps[workspace_id].extend(chunks)
        self._persist_index(workspace_id)

    def _tokenize(self, text: str) -> List[str]:
        return re.findall(r"[a-z0-9]+(?:'[a-z0-9]+)?", text.lower())

    def _fallback_similarity(self, query: str, text: str) -> float:
        query_tokens = self._tokenize(query)
        text_tokens = self._tokenize(text)

        if not query_tokens or not text_tokens:
            return 0.0

        query_counts = Counter(query_tokens)
        text_counts = Counter(text_tokens)
        overlap = sum(min(query_counts[word], text_counts[word]) for word in query_counts.keys() & text_counts.keys())

        coverage = overlap / max(1, len(query_counts))
        jaccard = overlap / max(1, len(set(query_counts.keys()) | set(text_counts.keys())))

        query_text = " ".join(query_tokens)
        text_text = " ".join(text_tokens)
        phrase_bonus = 1.0 if query_text in text_text else 0.0

        if query_text in text_text:
            coverage += 0.25

        score = 0.45 * coverage + 0.35 * jaccard + 0.20 * phrase_bonus
        return float(min(score, 1.0))

    def search(self, query: str, workspace_id: int, top_k: int = 5) -> List[Dict]:
        chunk_map = self.chunk_maps.get(workspace_id, [])

        if not chunk_map:
            return []

        if self.model is None:
            scored = []
            for chunk in chunk_map:
                searchable_text = " ".join(
                    [
                        chunk.get("text", ""),
                        chunk.get("paper_title", ""),
                        " ".join(chunk.get("authors", [])),
                        chunk.get("source_website", ""),
                    ]
                )
                score = self._fallback_similarity(query, searchable_text)
                if score > 0:
                    entry = chunk.copy()
                    entry["similarity_score"] = score
                    scored.append(entry)

            scored.sort(key=lambda item: item.get("similarity_score", 0.0), reverse=True)
            return scored[:top_k]

        index = self.indexes.get(workspace_id)
        if index is None or index.ntotal == 0:
            return []

        query_vec = self.model.encode([query], convert_to_numpy=True).astype("float32")
        k = min(top_k, index.ntotal)
        distances, indices = index.search(query_vec, k)

        results = []
        for dist, idx in zip(distances[0], indices[0]):
            if 0 <= idx < len(chunk_map):
                chunk = chunk_map[idx].copy()
                chunk["similarity_score"] = float(1 / (1 + dist))
                results.append(chunk)
        return results

    def build_context(self, chunks: List[Dict]) -> str:
        parts = []
        for i, chunk in enumerate(chunks, 1):
            authors = chunk.get("authors", [])
            author_str = ", ".join(authors) if isinstance(authors, list) else str(authors)
            part = (
                f"[Source {i}]\n"
                f"Paper: {chunk.get('paper_title', 'Unknown')}\n"
                f"Authors: {author_str}\n"
                f"Source Website: {chunk.get('source_website', 'Unknown')}\n"
                f"Retrieved Via: {chunk.get('source_type', 'Unknown')}\n"
                f"Content: {chunk.get('text', '')}\n"
            )
            parts.append(part)
        return "\n---\n".join(parts)

    def remove_workspace_documents(self, workspace_id: int, paper_id: int) -> None:
        if workspace_id not in self.chunk_maps:
            return

        remaining = [
            c for c in self.chunk_maps[workspace_id]
            if c.get("paper_id") != paper_id
        ]
        self.chunk_maps[workspace_id] = remaining

        new_index = faiss.IndexFlatL2(self.EMBEDDING_DIM)
        if remaining and self.model is not None:
            texts = [c["text"] for c in remaining]
            embeddings = self.model.encode(texts, convert_to_numpy=True).astype("float32")
            new_index.add(embeddings)
        self.indexes[workspace_id] = new_index
        self._persist_index(workspace_id)

    # ------------------------------------------------------------------ #
    # Persistence                                                          #
    # ------------------------------------------------------------------ #

    def _get_or_create_index(self, workspace_id: int) -> faiss.IndexFlatL2:
        if workspace_id not in self.indexes:
            self.indexes[workspace_id] = faiss.IndexFlatL2(self.EMBEDDING_DIM)
            self.chunk_maps[workspace_id] = []
        return self.indexes[workspace_id]

    def _persist_index(self, workspace_id: int) -> None:
        index_path = os.path.join(self.INDEX_DIR, f"workspace_{workspace_id}.index")
        map_path = os.path.join(self.INDEX_DIR, f"workspace_{workspace_id}.chunks")
        faiss.write_index(self.indexes[workspace_id], index_path)
        with open(map_path, "wb") as f:
            pickle.dump(self.chunk_maps[workspace_id], f)

    def _load_all_persisted_indexes(self) -> None:
        for filename in os.listdir(self.INDEX_DIR):
            if not filename.endswith(".index"):
                continue
            try:
                ws_id = int(filename.replace("workspace_", "").replace(".index", ""))
                index_path = os.path.join(self.INDEX_DIR, filename)
                map_path = os.path.join(self.INDEX_DIR, f"workspace_{ws_id}.chunks")
                self.indexes[ws_id] = faiss.read_index(index_path)
                if os.path.exists(map_path):
                    with open(map_path, "rb") as f:
                        self.chunk_maps[ws_id] = pickle.load(f)
                else:
                    self.chunk_maps[ws_id] = []
            except Exception:
                pass  # skip malformed index files


# Singleton — import rag_engine everywhere
rag_engine = RAGEngine()
