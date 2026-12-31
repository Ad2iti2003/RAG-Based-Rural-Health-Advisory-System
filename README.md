# RAG-Based Rural Health Advisory System

Answers health questions only from selected Government of India documents, with page citations.

## How it works
1. `sources.yaml` lists approved documents; only HTTPS government domains are accepted.
2. `rag/ingest.py` downloads, chunks, embeds (multilingual-e5-small) and indexes them.
3. A question goes through: emergency rules -> retrieval -> relevance gate ->
   Gemini with a sources-only prompt -> citation check. Any failed gate gives a refusal.

## Run
    python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    cp .env.example .env                                   # add your Google AI Studio key
    python -m rag.ingest
    python evaluate.py                                     # pick MIN_SCORE
    python -m uvicorn api:app --reload --port 8000         # backend API
    cd frontend && npm install && npm run dev              # React frontend (http://localhost:5173)
    python -m pytest

## Updating documents
Run `python -m rag.ingest` again (weekly, via cron or Task Scheduler). Each chunk stores
a file hash and the indexing date. New editions published at a NEW link must be added to
`sources.yaml` by hand.

## Limits
- Grounding reduces wrong answers but does not remove them. A citation check confirms the
  number exists, not that the source supports the claim.
- The emergency keyword list is incomplete and does not understand negation or typos.
- Some modules are old; check for newer editions.
- Scanned pages and tables may extract badly; Hindi PDFs with legacy fonts may be unreadable.
- A student project, not a medical device. Needs expert review before real use.


live demo - https://rural-health-advisory.vercel.app/
