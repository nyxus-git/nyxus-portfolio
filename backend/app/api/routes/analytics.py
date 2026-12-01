import hashlib
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel
from sqlalchemy import distinct, func
from sqlalchemy.orm import Session

from ...core.database import get_db
from ...core.deps import get_current_admin
from ...models.visitor import VisitorLog

router = APIRouter()


class TrackVisitPayload(BaseModel):
    path: str = "/"
    referrer: Optional[str] = None


def _get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    real_ip = request.headers.get("x-real-ip")
    if real_ip:
        return real_ip.strip()
    return request.client.host if request.client else "unknown"


def _compute_visitor_hash(request: Request) -> str:
    ip = _get_client_ip(request)
    ua = request.headers.get("user-agent", "unknown")
    raw = f"{ip}|{ua}".encode("utf-8", errors="ignore")
    return hashlib.sha256(raw).hexdigest()


def _get_summary_counts(db: Session) -> dict:
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    total_views = db.query(func.count(VisitorLog.id)).scalar() or 0
    unique_visitors = db.query(func.count(distinct(VisitorLog.visitor_hash))).scalar() or 0
    today_views = (
        db.query(func.count(VisitorLog.id))
        .filter(VisitorLog.visit_date == today_str)
        .scalar()
        or 0
    )
    today_unique = (
        db.query(func.count(distinct(VisitorLog.visitor_hash)))
        .filter(VisitorLog.visit_date == today_str)
        .scalar()
        or 0
    )
    return {
        "total_views": int(total_views),
        "unique_visitors": int(unique_visitors),
        "today_views": int(today_views),
        "today_unique": int(today_unique),
    }


@router.post("/track")
def track_visit(
    payload: TrackVisitPayload,
    request: Request,
    db: Session = Depends(get_db),
):
    """Record a portfolio page visit (privacy-preserving SHA-256 hash) and return updated totals."""
    clean_path = (payload.path or "/").strip()[:255]
    if not clean_path.startswith("/"):
        clean_path = f"/{clean_path}"

    # Ignore admin panel visits from inflating public visitor metrics
    if not clean_path.startswith("/admin"):
        today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        visitor_hash = _compute_visitor_hash(request)
        clean_ref = payload.referrer.strip()[:500] if payload.referrer else None

        db.add(
            VisitorLog(
                visitor_hash=visitor_hash,
                path=clean_path,
                referrer=clean_ref,
                visit_date=today_str,
            )
        )
        db.commit()

    return _get_summary_counts(db)


@router.get("/summary")
def get_public_summary(db: Session = Depends(get_db)):
    """Public summary endpoint for displaying total views & unique visitors."""
    return _get_summary_counts(db)


@router.get("/admin")
def get_admin_analytics(
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    """Detailed visitor analytics for the admin dashboard (last 7 days + top pages)."""
    summary = _get_summary_counts(db)

    now_utc = datetime.now(timezone.utc)
    start_date = (now_utc - timedelta(days=6)).strftime("%Y-%m-%d")

    daily_rows = (
        db.query(
            VisitorLog.visit_date,
            func.count(VisitorLog.id).label("views"),
            func.count(distinct(VisitorLog.visitor_hash)).label("unique"),
        )
        .filter(VisitorLog.visit_date >= start_date)
        .group_by(VisitorLog.visit_date)
        .all()
    )
    daily_map = {
        r.visit_date: {"views": int(r.views), "unique": int(r.unique)}
        for r in daily_rows
    }

    last_7_days = []
    for offset in range(6, -1, -1):
        day = (now_utc - timedelta(days=offset)).strftime("%Y-%m-%d")
        counts = daily_map.get(day, {"views": 0, "unique": 0})
        last_7_days.append({"date": day, **counts})

    top_pages_rows = (
        db.query(
            VisitorLog.path,
            func.count(VisitorLog.id).label("views"),
            func.count(distinct(VisitorLog.visitor_hash)).label("unique"),
        )
        .group_by(VisitorLog.path)
        .order_by(func.count(VisitorLog.id).desc())
        .limit(8)
        .all()
    )
    top_pages = [
        {"path": r.path, "views": int(r.views), "unique": int(r.unique)}
        for r in top_pages_rows
    ]

    return {
        **summary,
        "last_7_days": last_7_days,
        "top_pages": top_pages,
    }

