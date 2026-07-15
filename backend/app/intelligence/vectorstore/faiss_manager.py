import os
import numpy as np
import logging
from backend.app.core.settings import settings

try:
    import faiss
except ImportError:
    faiss = None

logger = logging.getLogger(__name__)

class FAISSManager:
    def __init__(self, dimension: int = 384): # Default for all-MiniLM-L6-v2
        self.dimension = dimension
        self.index_path = settings.FAISS_INDEX_PATH
        self.index = None
        
        if faiss:
            self.load_index()

    def _check_faiss(self):
        if not faiss:
            raise RuntimeError("faiss is not installed")

    def load_index(self):
        self._check_faiss()
        if os.path.exists(self.index_path):
            self.index = faiss.read_index(self.index_path)
            logger.info(f"Loaded FAISS index with {self.index.ntotal} vectors.")
        else:
            # Using IndexFlatIP since embeddings are normalized (IP = Cosine Similarity)
            self.index = faiss.IndexIDMap(faiss.IndexFlatIP(self.dimension))
            logger.info("Created new FAISS index.")

    def save_index(self):
        self._check_faiss()
        if self.index:
            faiss.write_index(self.index, self.index_path)
            logger.info("Saved FAISS index.")

    def insert(self, vector: np.ndarray, entity_id: int):
        self._check_faiss()
        vec = np.array([vector]).astype('float32')
        ids = np.array([entity_id]).astype('int64')
        self.index.add_with_ids(vec, ids)
        self.save_index()

    def delete(self, entity_id: int):
        self._check_faiss()
        if self.index:
            self.index.remove_ids(np.array([entity_id]).astype('int64'))
            self.save_index()

    def search(self, vector: np.ndarray, top_k: int = 10) -> tuple[np.ndarray, np.ndarray]:
        self._check_faiss()
        if not self.index or self.index.ntotal == 0:
            return np.array([]), np.array([])
            
        vec = np.array([vector]).astype('float32')
        distances, indices = self.index.search(vec, top_k)
        return distances[0], indices[0]

faiss_manager = FAISSManager()
