import json
from pathlib import Path
from typing import Optional

import cv2
import numpy as np

from ..config import STORAGE_DIR

DB = STORAGE_DIR / "fingerprints.json"


def _load() -> list[dict]:
    if not DB.exists():
        return []
    return json.loads(DB.read_text(encoding="utf-8"))


def _save(items: list[dict]) -> None:
    DB.parent.mkdir(parents=True, exist_ok=True)
    DB.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")


def _dhash64(image: np.ndarray) -> str:
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    small = cv2.resize(gray, (9, 8), interpolation=cv2.INTER_AREA)
    diff = small[:, 1:] > small[:, :-1]
    bits = "".join("1" if v else "0" for v in diff.flatten())
    return hex(int(bits, 2))[2:].zfill(16)


def _ahash64(image: np.ndarray) -> str:
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    small = cv2.resize(gray, (8, 8), interpolation=cv2.INTER_AREA)
    avg = small.mean()
    bits = "".join("1" if v > avg else "0" for v in small.flatten())
    return hex(int(bits, 2))[2:].zfill(16)


def _hist64(image: np.ndarray) -> list[float]:
    hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)
    hist = cv2.calcHist([hsv], [0, 1], None, [8, 8], [0, 180, 0, 256])
    hist = cv2.normalize(hist, hist).flatten().astype(float)
    return hist.tolist()


def _hamming_hex(a: str, b: str) -> int:
    return (int(a, 16) ^ int(b, 16)).bit_count()


def _hist_dist(a: list[float], b: list[float]) -> float:
    av = np.array(a, dtype=np.float32)
    bv = np.array(b, dtype=np.float32)
    return float(np.linalg.norm(av - bv))


def _fingerprint(image: np.ndarray) -> dict:
    return {
        "dhash": _dhash64(image),
        "ahash": _ahash64(image),
        "hist": _hist64(image),
    }


def register_image_fingerprints(image: np.ndarray, user_id: str, payload: str) -> None:
    items = _load()
    variants = [image]

    ok, enc = cv2.imencode('.jpg', image, [int(cv2.IMWRITE_JPEG_QUALITY), 82])
    if ok:
        jpg = cv2.imdecode(np.frombuffer(enc.tobytes(), dtype=np.uint8), cv2.IMREAD_COLOR)
        if jpg is not None:
            variants.append(jpg)

    h, w = image.shape[:2]
    variants.append(cv2.resize(image, (max(256, int(w * 0.9)), max(256, int(h * 0.9))), interpolation=cv2.INTER_AREA))

    ch, cw = int(h * 0.96), int(w * 0.96)
    y0, x0 = (h - ch) // 2, (w - cw) // 2
    crop = image[y0:y0+ch, x0:x0+cw]
    crop = cv2.resize(crop, (w, h), interpolation=cv2.INTER_AREA)
    variants.append(crop)

    for v in variants:
        fp = _fingerprint(v)
        items.append({"user_id": user_id, "payload": payload, **fp})

    if len(items) > 10000:
        items = items[-10000:]
    _save(items)


def match_by_fingerprint(image: np.ndarray) -> Optional[dict]:
    items = _load()
    if not items:
        return None

    fp = _fingerprint(image)
    best = None
    best_score = 1e9

    for it in items:
        try:
            d1 = _hamming_hex(fp["dhash"], it["dhash"])
            d2 = _hamming_hex(fp["ahash"], it["ahash"])
            d3 = _hist_dist(fp["hist"], it["hist"])
            score = d1 + d2 + (d3 * 10.0)
        except Exception:
            continue
        if score < best_score:
            best_score = score
            best = it

    if best is None:
        return None

    out = dict(best)
    out["score"] = round(float(best_score), 4)
    out["strong"] = best_score <= 38
    return out
