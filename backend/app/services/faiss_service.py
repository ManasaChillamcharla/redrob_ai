from __future__ import annotations
import os
import numpy as np
import faiss
from app.utils.logger import get_logger

logger = get_logger(__name__)


class FAISSService:
    def __init__(self, dim: int):
        self.dim = dim
        self.index = faiss.IndexFlatIP(dim)  # Inner product = cosine similarity (normalized vecs)
        self.candidate_ids: list[str] = []

    def add(self, candidate_ids: list[str], embeddings: np.ndarray):
        assert embeddings.shape[1] == self.dim
        self.candidate_ids.extend(candidate_ids)
        self.index.add(embeddings.astype(np.float32))
        logger.info(f"Added {len(candidate_ids)} candidates to FAISS index. Total: {self.index.ntotal}")

    def search(self, query_embedding: np.ndarray, top_k: int) -> list[tuple[str, float]]:
        query = query_embedding.reshape(1, -1).astype(np.float32)
        scores, indices = self.index.search(query, min(top_k, self.index.ntotal))
        results = []
        for score, idx in zip(scores[0], indices[0]):
            if idx >= 0:
                results.append((self.candidate_ids[idx], float(score)))
        return results

    def reset(self):
        self.index = faiss.IndexFlatIP(self.dim)
        self.candidate_ids = []
