from functools import lru_cache

MODEL_NAME = "BAAI/bge-small-en-v1.5"
DIM = 384
QUERY_PREFIX = "Represent this sentence for searching relevant passages: "


@lru_cache(maxsize=1)
def model():
    import torch
    from sentence_transformers import SentenceTransformer

    device = "cuda" if torch.cuda.is_available() else "cpu"
    return SentenceTransformer(MODEL_NAME, device=device)


def embed(texts: list[str], query: bool = False):
    if query:
        texts = [QUERY_PREFIX + t for t in texts]
    return model().encode(texts, batch_size=32, normalize_embeddings=True)
