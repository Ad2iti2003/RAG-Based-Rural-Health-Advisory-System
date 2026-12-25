"""Download approved PDFs, split them into chunks, and build the search index.
Run again any time to pick up updated documents:  python -m rag.ingest
"""
import hashlib
import json
from datetime import date
from urllib.parse import urlparse

import numpy as np
import requests
import yaml
from pypdf import PdfReader

from .config import PDF_DIR, INDEX_DIR, SOURCES
from .embed import embed_passages


def is_allowed(url, domains):
    parts = urlparse(url)
    host = (parts.hostname or "").lower()
    return parts.scheme == "https" and any(host == d or host.endswith("." + d) for d in domains)


def download(doc, domains):
    """Return the local PDF path. Falls back to the saved copy if the site is down."""
    path = PDF_DIR / f"{doc['id']}.pdf"
    try:
        if not is_allowed(doc["url"], domains):
            raise ValueError("URL is not on an allowed government domain")
        r = requests.get(doc["url"], timeout=60)
        r.raise_for_status()
        if not is_allowed(r.url, domains):
            raise ValueError("redirected outside allowed domains")
        if not r.content.startswith(b"%PDF"):
            raise ValueError("response is not a PDF")
        path.write_bytes(r.content)
    except Exception as e:
        print(f"  ! {doc['id']}: {e}")
        if path.exists():
            print("    using the previously saved copy")
        else:
            print(f"    download it in a browser and save it as {path}")
    return path if path.exists() else None


def chunk_text(text, size=900, overlap=150):
    text = " ".join(text.split())
    chunks, start = [], 0
    while start < len(text):
        end = min(start + size, len(text))
        if end < len(text):
            cut = text.rfind(" ", start + size // 2, end)
            if cut != -1:
                end = cut
        chunks.append(text[start:end].strip())
        if end == len(text):
            break
        start = max(end - overlap, start + 1)
    return chunks


def build():
    cfg = yaml.safe_load(SOURCES.read_text(encoding="utf-8"))
    PDF_DIR.mkdir(parents=True, exist_ok=True)
    INDEX_DIR.mkdir(parents=True, exist_ok=True)
    chunks = []
    for doc in cfg["documents"]:
        print(f"Processing {doc['id']}")
        path = download(doc, cfg["allowed_domains"])
        if not path:
            continue
        version = hashlib.sha256(path.read_bytes()).hexdigest()[:12]
        before = len(chunks)
        for page_no, page in enumerate(PdfReader(path).pages, start=1):
            for piece in chunk_text(page.extract_text() or ""):
                if len(piece) > 100:
                    chunks.append({"text": piece, "title": doc["title"], "url": doc["url"],
                                   "page": page_no, "version": version,
                                   "indexed_on": date.today().isoformat()})
        print(f"  {len(chunks) - before} chunks (version {version})")
    if not chunks:
        raise SystemExit("Nothing indexed. Add the PDFs to data/pdfs/ and run again.")
    np.save(INDEX_DIR / "vectors.npy", embed_passages([c["text"] for c in chunks]))
    (INDEX_DIR / "chunks.json").write_text(json.dumps(chunks, ensure_ascii=False), encoding="utf-8")
    print(f"Indexed {len(chunks)} chunks")


if __name__ == "__main__":
    build()
