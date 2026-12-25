import os
from pathlib import Path
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")

PDF_DIR = ROOT / "data" / "pdfs"
INDEX_DIR = ROOT / "data" / "index"
SOURCES = ROOT / "sources.yaml"

EMBED_MODEL = "intfloat/multilingual-e5-small"   # handles Hindi + English
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
TOP_K = 5
MIN_SCORE = float(os.getenv("MIN_SCORE", "0.82"))  # tune with evaluate.py
