import json
import re
from typing import Dict, Optional

from ..config import USERS_DB_PATH

DB_PATH = USERS_DB_PATH
UID_RE = re.compile(r"uid=(\d{6})")
DEFAULT_USERS: Dict[str, dict] = {
    "alice": {
        "user_id": "000001",
        "username": "alice",
        "password": "123456",
        "watermark_payload": "uid=000001",
    },
    "水印大师": {
        "user_id": "000002",
        "username": "水印大师",
        "password": "GCCL",
        "watermark_payload": "uid=000002",
    },
}


def _default_users() -> Dict[str, dict]:
    return {key: dict(value) for key, value in DEFAULT_USERS.items()}


def _load() -> Dict[str, dict]:
    if not DB_PATH.exists():
        return _default_users()
    users = json.loads(DB_PATH.read_text(encoding="utf-8-sig"))
    for username, user in DEFAULT_USERS.items():
        users.setdefault(username, dict(user))
    return users


def _save(data: Dict[str, dict]) -> None:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    DB_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def make_watermark_payload(user_id: str, username: str) -> str:
    return f"uid={user_id}"


def extract_uid(payload: str) -> str:
    m = UID_RE.search(payload or "")
    return m.group(1) if m else ""


def upsert_user(username: str, password: str) -> dict:
    users = _load()
    user = users.get(username)
    if user is None:
        user_id = str(len(users) + 1).zfill(6)
        user = {
            "user_id": user_id,
            "username": username,
            "password": password,
            "watermark_payload": make_watermark_payload(user_id, username),
        }
        users[username] = user
    elif user["password"] != password:
        raise ValueError("invalid password")
    else:
        user["watermark_payload"] = make_watermark_payload(user["user_id"], user["username"])
        users[username] = user

    _save(users)
    return user


def find_user_by_uid(uid: str) -> Optional[dict]:
    if not uid:
        return None
    users = _load().values()
    for u in users:
        if u.get("user_id") == uid:
            return u
    return None


def find_user_by_payload(payload: str) -> Optional[dict]:
    users = _load().values()
    for u in users:
        if u.get("watermark_payload") == payload:
            return u
    return None


def list_users() -> list[dict]:
    users = _load().values()
    return [
        {
            "user_id": u.get("user_id", ""),
            "username": u.get("username", ""),
            "watermark_payload": u.get("watermark_payload", ""),
        }
        for u in users
    ]


def get_latest_user() -> Optional[dict]:
    users = list(_load().values())
    if not users:
        return None
    users.sort(key=lambda x: x.get("user_id", ""))
    return users[-1]
