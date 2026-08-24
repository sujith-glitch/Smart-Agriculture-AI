"""
FastAPI Router for Farmer Dashboard Summary Metrics.
"""

from typing import Optional
from fastapi import APIRouter, Depends, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import func

from backend.app.database import get_db
from backend.app.models import User, FieldAnalysisHistory
from backend.app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/dashboard", tags=["Farmer Dashboard"])

class DashboardSummaryResponse(BaseModel):
    total_analyses: int
    irrigation_required_count: int
    monitor_count: int
    no_irrigation_needed_count: int
    high_priority_count: int
    latest_analysis_timestamp: Optional[str] = None


@router.get(
    "/summary",
    response_model=DashboardSummaryResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Authenticated User's Dashboard Summary Statistics"
)
def get_dashboard_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Computes summary metrics for the authenticated farmer:
    - total analyses
    - irrigation required count
    - monitor count
    - no irrigation needed count
    - high priority count
    - latest analysis timestamp
    """
    user_records = db.query(FieldAnalysisHistory).filter(FieldAnalysisHistory.user_id == current_user.id)

    total_analyses = user_records.count()

    irrigation_required_count = user_records.filter(
        func.upper(FieldAnalysisHistory.recommendation_status) == "IRRIGATION_REQUIRED"
    ).count()

    monitor_count = user_records.filter(
        func.upper(FieldAnalysisHistory.recommendation_status) == "MONITOR"
    ).count()

    no_irrigation_needed_count = user_records.filter(
        func.upper(FieldAnalysisHistory.recommendation_status) == "NO_IRRIGATION_NEEDED"
    ).count()

    high_priority_count = user_records.filter(
        func.upper(FieldAnalysisHistory.priority) == "HIGH"
    ).count()

    latest_record = user_records.order_by(FieldAnalysisHistory.created_at.desc()).first()
    latest_timestamp = latest_record.created_at.isoformat() if latest_record else None

    return {
        "total_analyses": total_analyses,
        "irrigation_required_count": irrigation_required_count,
        "monitor_count": monitor_count,
        "no_irrigation_needed_count": no_irrigation_needed_count,
        "high_priority_count": high_priority_count,
        "latest_analysis_timestamp": latest_timestamp
    }
