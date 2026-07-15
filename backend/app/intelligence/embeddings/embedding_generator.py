import numpy as np
import logging
import threading
from typing import Dict, Any, List
from backend.app.core.settings import settings
import json

try:
    from sentence_transformers import SentenceTransformer
except ImportError:
    SentenceTransformer = None

logger = logging.getLogger(__name__)

class EmbeddingGenerator:
    def __init__(self):
        self.model_name = settings.AI_EMBEDDING_MODEL
        self.model = None
        self._cache = {}
        self._lock = threading.Lock()

    def _load_model(self):
        if not SentenceTransformer:
            raise RuntimeError("sentence-transformers is not installed")
        if not self.model:
            logger.info(f"Loading Embedding Model: {self.model_name}")
            self.model = SentenceTransformer(self.model_name)

    def generate(self, text: str) -> np.ndarray:
        with self._lock:
            if text in self._cache:
                return self._cache[text]
        self._load_model()
        embedding = self.model.encode(text, normalize_embeddings=True)
        with self._lock:
            self._cache[text] = embedding
        return embedding

    def generate_for_job(self, job_profile: Dict[str, Any]) -> np.ndarray:
        # Create a dense semantic representation by concatenating key fields
        parts = [
            job_profile.get("job_summary", ""),
            " ".join(job_profile.get("required_skills", [])),
            " ".join(job_profile.get("technologies", [])),
            job_profile.get("experience_level", "")
        ]
        text = " | ".join([p for p in parts if p])
        return self.generate(text)

    def generate_for_candidate(self, candidate_profile: Dict[str, Any]) -> np.ndarray:
        parts = [
            candidate_profile.get("candidate_summary", ""),
            " ".join(candidate_profile.get("technical_skills", [])),
            " ".join(candidate_profile.get("technologies", [])),
            " ".join([exp.get("title", "") for exp in candidate_profile.get("experience", [])])
        ]
        text = " | ".join([p for p in parts if p])
        return self.generate(text)

embedding_generator = EmbeddingGenerator()
