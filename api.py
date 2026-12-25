"""FastAPI backend serving the RAG pipeline for the React frontend."""
from contextlib import asynccontextmanager
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from rag.config import GEMINI_MODEL, MIN_SCORE, ROOT
from rag.location import find_nearby_hospitals
from rag.pipeline import REFUSAL, answer, load_index

_state = {
    "chunks": None,
    "vectors": None,
    "index_error": None,
    "documents": [],
}


def _summarize_documents(chunks):
    docs = {}
    for c in chunks:
        key = c["url"]
        if key not in docs:
            docs[key] = {
                "title": c["title"],
                "url": c["url"],
                "version": c.get("version", ""),
                "indexed_on": c.get("indexed_on", ""),
                "chunks": 0,
            }
        docs[key]["chunks"] += 1
    return list(docs.values())


def _api_key_configured():
    key = os.getenv("GEMINI_API_KEY", "").strip()
    return bool(key) and key != "paste_your_key_here"


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        chunks, vectors = load_index()
        _state["chunks"] = chunks
        _state["vectors"] = vectors
        _state["documents"] = _summarize_documents(chunks)
        _state["index_error"] = None
    except FileNotFoundError:
        _state["index_error"] = "No index found. Run `python -m rag.ingest` first."
    yield


app = FastAPI(title="Rural Health Advisory API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class AskRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000)
    lat: float | None = Field(default=None, ge=-90.0, le=90.0)
    lon: float | None = Field(default=None, ge=-180.0, le=180.0)


class SourceItem(BaseModel):
    title: str
    url: str
    page: int
    text: str
    indexed_on: str
    version: str = ""
    score: float


class HospitalItem(BaseModel):
    name: str
    type: str
    phone: str = ""
    address: str = ""
    distance_km: float
    lat: float
    lon: float
    maps_url: str


class AskResponse(BaseModel):
    emergency: bool
    refused: bool
    mode: str = "refused"
    answer: str
    sources: list[SourceItem]
    nearby_hospitals: list[HospitalItem] = []


@app.get("/api/health")
def health():
    loaded = _state["chunks"] is not None
    return {
        "status": "ok" if loaded else "index_missing",
        "index_loaded": loaded,
        "index_error": _state["index_error"],
        "chunk_count": len(_state["chunks"]) if loaded else 0,
        "documents": _state["documents"],
        "api_key_configured": _api_key_configured(),
        "model": GEMINI_MODEL,
        "min_score": MIN_SCORE,
    }


@app.get("/api/hospitals", response_model=list[HospitalItem])
def hospitals(lat: float, lon: float, limit: int = 3):
    if not (-90.0 <= lat <= 90.0 and -180.0 <= lon <= 180.0):
        raise HTTPException(status_code=400, detail="Invalid latitude or longitude.")
    safe_limit = max(1, min(limit, 5))
    return find_nearby_hospitals(lat, lon, limit=safe_limit)


@app.post("/api/ask", response_model=AskResponse)
def ask(req: AskRequest):
    question = req.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
    if _state["chunks"] is None or _state["vectors"] is None:
        raise HTTPException(
            status_code=503,
            detail=_state["index_error"] or "Search index is not loaded.",
        )
    allow_general = os.getenv("ALLOW_GENERAL_FALLBACK", "true").lower() in ("1", "true", "yes")
    try:
        res = answer(
            question,
            _state["chunks"],
            _state["vectors"],
            allow_general=allow_general,
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"The answer service failed. Please ask a health worker. ({type(e).__name__})",
        ) from e

    mode = res.get("mode", "refused")
    refused = mode == "refused" or (
        (not res["emergency"]) and (not res["sources"]) and (res["answer"] == REFUSAL)
    )
    nearby = []
    if req.lat is not None and req.lon is not None:
        nearby = find_nearby_hospitals(req.lat, req.lon, limit=3)

    return {
        "emergency": bool(res["emergency"]),
        "refused": refused,
        "mode": mode,
        "answer": res["answer"],
        "sources": [
            {
                "title": s["title"],
                "url": s["url"],
                "page": int(s["page"]),
                "text": s["text"],
                "indexed_on": s.get("indexed_on", ""),
                "version": s.get("version", ""),
                "score": float(s.get("score", 0.0)),
            }
            for s in res["sources"]
        ],
        "nearby_hospitals": nearby,
    }


dist_dir = Path(ROOT) / "frontend" / "dist"
if dist_dir.exists():
    app.mount("/", StaticFiles(directory=str(dist_dir), html=True), name="frontend")
