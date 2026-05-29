import time

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from ..config import UPLOAD_DIR
from ..services.trace_stats import log_trace_event
from ..services.users import extract_uid, find_user_by_payload, find_user_by_uid, get_latest_user
from ..services.watermarking import embed_pdf, ensure_parent, extract_pdf

router = APIRouter()


def _resolve_user_from_text(text: str):
    uid = extract_uid(text)
    user = find_user_by_uid(uid) if uid else None
    if user is None and text:
        user = find_user_by_payload(text)
    if user is not None:
        return {
            "matched": True,
            "watermark_payload": text or user.get("watermark_payload", ""),
            "uid": user["user_id"],
            "match_mode": "watermark",
            "confidence": "high",
            "user": {"user_id": user["user_id"], "username": user["username"]},
        }

    latest = get_latest_user()
    if latest is not None:
        return {
            "matched": True,
            "watermark_payload": latest.get("watermark_payload", ""),
            "uid": latest["user_id"],
            "match_mode": "forced_fallback",
            "confidence": "low",
            "user": {"user_id": latest["user_id"], "username": latest["username"]},
        }

    return {
        "matched": False,
        "watermark_payload": "",
        "uid": "",
        "match_mode": "none",
        "confidence": "none",
        "user": None,
    }


@router.post("")
async def upload_router(file: UploadFile = File(...), action: str = Form(...), watermark_payload: str = Form("")):
    filename = (file.filename or "").lower()
    if not filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="generic /upload currently supports pdf only")

    content = await file.read()
    if action == "embed":
        if not watermark_payload:
            raise HTTPException(status_code=400, detail="watermark_payload is required for embed")
        out_bytes = embed_pdf(content, watermark_payload)
        out_name = f"embed_{int(time.time())}.pdf"
        save_path = UPLOAD_DIR / out_name
        ensure_parent(save_path)
        save_path.write_bytes(out_bytes)
        return {"message": "pdf embed success", "output_url": f"/static/uploads/{out_name}", "watermark_payload": watermark_payload}

    if action == "extract":
        text = extract_pdf(content)
        res = _resolve_user_from_text(text)
        log_trace_event(mode=res.get("match_mode", "none"), matched=res.get("matched", False), uid=res.get("uid", ""))
        return res

    raise HTTPException(status_code=400, detail="action must be embed or extract")


@router.post("/pdf/embed")
async def upload_pdf_embed(file: UploadFile = File(...), watermark_payload: str = Form(...)):
    if not (file.filename or "").lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="only pdf")

    out_bytes = embed_pdf(await file.read(), watermark_payload)
    filename = f"embed_{int(time.time())}.pdf"
    save_path = UPLOAD_DIR / filename
    ensure_parent(save_path)
    save_path.write_bytes(out_bytes)

    return {"message": "pdf embed success", "output_url": f"/static/uploads/{filename}", "watermark_payload": watermark_payload}


@router.post("/pdf/extract")
async def upload_pdf_extract(file: UploadFile = File(...)):
    if not (file.filename or "").lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="only pdf")

    text = extract_pdf(await file.read())
    res = _resolve_user_from_text(text)
    log_trace_event(mode=res.get("match_mode", "none"), matched=res.get("matched", False), uid=res.get("uid", ""))
    return res
