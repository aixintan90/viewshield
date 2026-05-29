from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..services.users import upsert_user

router = APIRouter()


class LoginRequest(BaseModel):
    username: str
    password: str


@router.post("/login")
def login(payload: LoginRequest):
    try:
        user = upsert_user(payload.username.strip(), payload.password)
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))

    return {
        "user_id": user["user_id"],
        "username": user["username"],
        "watermark_payload": user["watermark_payload"],
    }
