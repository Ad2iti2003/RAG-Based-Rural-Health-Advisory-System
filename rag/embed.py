from functools import lru_cache
import numpy as np
from .config import EMBED_MODEL


@lru_cache(maxsize=1)
def _model():
    from sentence_transformers import SentenceTransformer
    return SentenceTransformer(EMBED_MODEL)


def embed_passages(texts):
    return np.asarray(_model().encode(["passage: " + t for t in texts], normalize_embeddings=True))


def embed_query(text):
    return np.asarray(_model().encode("query: " + text, normalize_embeddings=True))
