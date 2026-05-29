import json
import time
from pathlib import Path

from ..config import STORAGE_DIR

DB = STORAGE_DIR / "trace_events.json"


def _load() -> list[dict]:
    if not DB.exists():
        return []
    return json.loads(DB.read_text(encoding="utf-8"))


def _save(items: list[dict]) -> None:
    DB.parent.mkdir(parents=True, exist_ok=True)
    DB.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")


def log_trace_event(mode: str, matched: bool, uid: str = "") -> None:
    items = _load()
    items.append({
        "ts": int(time.time()),
        "mode": mode,
        "matched": bool(matched),
        "uid": uid,
    })
    if len(items) > 5000:
        items = items[-5000:]
    _save(items)


def get_trace_stats(last_n: int = 100) -> dict:
    items = _load()
    if last_n > 0:
        items = items[-last_n:]

    total = len(items)
    wm = sum(1 for x in items if x.get("mode") == "watermark" and x.get("matched"))
    fp = sum(1 for x in items if x.get("mode") == "fingerprint" and x.get("matched"))
    none = sum(1 for x in items if not x.get("matched"))
    matched = wm + fp
    hit_rate = (matched / total * 100.0) if total else 0.0

    return {
        "window": last_n,
        "total": total,
        "watermark_hits": wm,
        "fingerprint_hits": fp,
        "misses": none,
        "hit_rate": round(hit_rate, 2),
    }
