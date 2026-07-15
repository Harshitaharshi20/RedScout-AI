import numpy as np
from typing import List, Tuple
from backend.app.intelligence.vectorstore.faiss_manager import faiss_manager

class SemanticRetriever:
    @staticmethod
    def retrieve(job_vector: np.ndarray, top_k: int = 10) -> List[Tuple[int, float]]:
        """Returns a list of (entity_id, semantic_similarity_score)"""
        distances, indices = faiss_manager.search(job_vector, top_k)
        results = []
        for dist, idx in zip(distances, indices):
            if idx != -1: # FAISS returns -1 if there are not enough items
                results.append((int(idx), float(dist)))
        return results

semantic_retriever = SemanticRetriever()
