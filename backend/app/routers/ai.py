from typing import List
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.dependencies import require_admin
from app.models.user import User
from app.utils.ai_summary import generate_dashboard_ai_summary

router = APIRouter(prefix="/api/ai", tags=["AI Analytics"])


class FacultyBreakdownItem(BaseModel):
    name: str
    fullName: str = ""
    count: int = Field(ge=0)


class JobDistributionItem(BaseModel):
    name: str
    value: int = Field(ge=0)
    percentage: int = Field(ge=0, le=100)


class DashboardSummaryRequest(BaseModel):
    year_filter: str = "all"
    term_filter: str = "all"
    job_type_filter: str = "all"
    active_jobs_count: int = Field(ge=0)
    total_applicants: int = Field(ge=0)
    approved_placements: int = Field(ge=0)
    total_budget: float = Field(ge=0)
    faculty_breakdown: List[FacultyBreakdownItem] = []
    job_distribution: List[JobDistributionItem] = []


class DashboardSummaryResponse(BaseModel):
    overview: str
    highlights: List[str]
    source: str  # "gemini" | "fallback"
    model: str
    cached: bool
    generated_at: str


@router.post("/dashboard-summary/", response_model=DashboardSummaryResponse)
@router.post("/dashboard-summary", response_model=DashboardSummaryResponse, include_in_schema=False)
def create_dashboard_ai_summary(
    payload: DashboardSummaryRequest,
    _: User = Depends(require_admin),
):
    """
    Generate an on-demand executive summary for the Admin Analytics Dashboard.
    Accepts only anonymized aggregate metrics (zero student PII).
    """
    return generate_dashboard_ai_summary(payload.model_dump())
