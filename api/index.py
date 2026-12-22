import sys
from pathlib import Path

# Add backend/ to Python path so Vercel Serverless Function can import FastAPI app
backend_dir = Path(__file__).resolve().parent.parent / "backend"
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from main import app  # noqa: E402,F401
