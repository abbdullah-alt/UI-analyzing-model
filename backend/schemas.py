from typing import Literal, List, Optional
from pydantic import BaseModel, Field


class ScoresBreakdown(BaseModel):
    model_config = {"extra": "forbid"}
    contrast: int = Field(..., ge=0, le=100, description="Contrast and readability score (0-100)")
    hierarchy: int = Field(..., ge=0, le=100, description="Visual hierarchy score (0-100)")
    spacing: int = Field(..., ge=0, le=100, description="Spacing and layout consistency score (0-100)")
    responsiveness: int = Field(..., ge=0, le=100, description="Mobile responsiveness score (0-100)")


class CritiqueItem(BaseModel):
    model_config = {"extra": "forbid"}
    category: str = Field(..., description="Category: Contrast, Hierarchy, Spacing, or Responsiveness")
    severity: Literal["Critical", "Moderate", "Polish"] = Field(..., description="Critique severity level")
    line_number: Optional[int] = Field(None, description="The specific source code line number where the issue occurs (if HTML/CSS code was provided)")
    code_snippet: Optional[str] = Field(None, description="The specific offending code snippet or HTML tag")
    roast: str = Field(..., description="Punchy, witty critique pointing out the design flaw")
    fix: str = Field(..., description="Concrete CSS or Bootstrap recommendation to resolve the flaw")


class UIAuditResponse(BaseModel):
    model_config = {"extra": "forbid"}
    overall_score: int = Field(..., ge=0, le=100, description="Overall UX score between 0 and 100")
    scores: ScoresBreakdown = Field(
        ...,
        description="Category breakdown scores: contrast, hierarchy, spacing, responsiveness (each 0-100)"
    )
    critiques: List[CritiqueItem] = Field(..., description="List of specific design critiques")
    redesigned_html: str = Field(
        ...,
        description="A complete, self-contained HTML5 document styled with Bootstrap 5 CDN link"
    )


class RestyleResponse(BaseModel):
    model_config = {"extra": "forbid"}
    redesigned_html: str = Field(
        ...,
        description="The restyled self-contained HTML5 document using the requested color theme"
    )
