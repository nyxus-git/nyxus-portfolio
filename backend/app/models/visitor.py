from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, Integer, String
from ..core.database import Base


class VisitorLog(Base):
    __tablename__ = "visitor_logs"

    id = Column(Integer, primary_key=True, index=True)
    visitor_hash = Column(String(64), index=True, nullable=False)
    path = Column(String(255), index=True, nullable=False, default="/")
    referrer = Column(String(500), nullable=True)
    visit_date = Column(String(10), index=True, nullable=False)  # YYYY-MM-DD (UTC)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
    )

