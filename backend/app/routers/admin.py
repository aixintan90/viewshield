from fastapi import APIRouter, Query

from ..services.trace_stats import get_trace_stats
from ..services.users import list_users

router = APIRouter()


@router.get("/users")
def get_users():
    return {"items": list_users()}


@router.get("/stats")
def get_stats(last_n: int = Query(default=100, ge=1, le=5000)):
    return get_trace_stats(last_n)
