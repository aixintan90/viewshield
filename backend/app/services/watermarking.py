from io import BytesIO
from pathlib import Path

import cv2
import numpy as np
import pypdfium2 as pdfium
from PIL import Image
from imwatermark import WatermarkDecoder, WatermarkEncoder

WM_MAX_BYTES = 16
WM_BITS_LEN = WM_MAX_BYTES * 8


def _normalize_payload(payload: str) -> bytes:
    raw = payload.encode("utf-8")[:WM_MAX_BYTES]
    return raw.ljust(WM_MAX_BYTES, b" ")


def _decode_payload(raw: bytes) -> str:
    if not raw or all(b == 0 for b in raw):
        return ""
    return raw.rstrip(b" ").decode("utf-8", errors="ignore")


def read_image_bytes(file_bytes: bytes) -> np.ndarray:
    arr = np.frombuffer(file_bytes, dtype=np.uint8)
    image = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if image is None:
        raise ValueError("invalid image data")
    return image


def encode_image(image: np.ndarray, payload: str, method: str = "dwtDct") -> np.ndarray:
    encoder = WatermarkEncoder()
    encoder.set_watermark("bytes", _normalize_payload(payload))
    return encoder.encode(image, method)


def try_decode_image(image: np.ndarray, method: str = "dwtDct") -> str:
    decoder = WatermarkDecoder("bytes", WM_BITS_LEN)
    raw = decoder.decode(image, method)
    return _decode_payload(raw)


def robust_decode_image(image: np.ndarray) -> str:
    h, w = image.shape[:2]
    variants = [image]
    variants.append(cv2.resize(image, (max(256, w), max(256, h))))

    ch, cw = int(h * 0.95), int(w * 0.95)
    y0, x0 = (h - ch) // 2, (w - cw) // 2
    cropped = image[y0 : y0 + ch, x0 : x0 + cw]
    variants.append(cv2.resize(cropped, (w, h)))

    for var in variants:
        try:
            text = try_decode_image(var)
            if text and "uid=" in text:
                return text
        except Exception:
            continue
    return ""


def image_to_bytes(image: np.ndarray, ext: str = ".png") -> bytes:
    ok, encoded = cv2.imencode(ext, image)
    if not ok:
        raise ValueError("image encoding failed")
    return encoded.tobytes()


def _pdf_to_images(pdf_bytes: bytes, scale: float = 2.0) -> list[np.ndarray]:
    doc = pdfium.PdfDocument(pdf_bytes)
    out = []
    for i in range(len(doc)):
        page = doc[i]
        bmp = page.render(scale=scale)
        pil = bmp.to_pil().convert("RGB")
        rgb = np.array(pil)
        bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
        out.append(bgr)
    return out


def _images_to_pdf_bytes(images_bgr: list[np.ndarray]) -> bytes:
    if not images_bgr:
        raise ValueError("empty pdf pages")
    pil_images = []
    for bgr in images_bgr:
        rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
        pil_images.append(Image.fromarray(rgb))

    buf = BytesIO()
    first, rest = pil_images[0], pil_images[1:]
    first.save(buf, format="PDF", save_all=True, append_images=rest)
    return buf.getvalue()


def embed_pdf(pdf_bytes: bytes, payload: str) -> bytes:
    pages = _pdf_to_images(pdf_bytes, scale=2.0)
    wm_pages = [encode_image(p, payload) for p in pages]
    return _images_to_pdf_bytes(wm_pages)


def extract_pdf(pdf_bytes: bytes) -> str:
    pages = _pdf_to_images(pdf_bytes, scale=2.0)
    for p in pages:
        t = robust_decode_image(p)
        if t:
            return t
    return ""


def ensure_parent(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
