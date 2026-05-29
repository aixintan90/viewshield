import os
from pathlib import Path

from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parents[2]
BACKEND_DIR = ROOT_DIR / "backend"

load_dotenv(ROOT_DIR / ".env")
load_dotenv(BACKEND_DIR / ".env")


def _abs_from_root(relative_path: str) -> Path:
    return (ROOT_DIR / relative_path).resolve()


BACKEND_HOST = os.getenv("BACKEND_HOST", "127.0.0.1")
BACKEND_PORT = int(os.getenv("BACKEND_PORT", "8000"))

STORAGE_DIR = Path(os.getenv("STORAGE_DIR", str(_abs_from_root("backend/storage")))).resolve()
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", str(STORAGE_DIR / "uploads"))).resolve()
USERS_DB_PATH = Path(os.getenv("USERS_DB_PATH", str(STORAGE_DIR / "users.json"))).resolve()
