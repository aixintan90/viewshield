from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .config import STORAGE_DIR
from .routers import auth, watermark, files, admin

app = FastAPI(title="Leak Trace Watermark", version="1.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(watermark.router, tags=["watermark"])
app.include_router(files.router, prefix="/upload", tags=["files"])
app.include_router(admin.router, prefix="/admin", tags=["admin"])

STORAGE_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/static", StaticFiles(directory=str(STORAGE_DIR)), name="static")


@app.get("/")
def health():
    return {"message": "ok", "version": "1.2.0"}
