from typing import Literal, Dict, List
from pydantic import BaseModel, Field

class CritiqueItem(BaseModel):
    category: str = Field(..., description="Category: Contrast, Hierarchy, Spacing, or Responsiveness")
    severity: Literal["Critical", "Moderate", "Polish"] = Field(..., description="Critique severity level")
    roast: str = Field(..., description="Punchy, witty critique pointing out the design flaw")
    fix: str = Field(..., description="Concrete CSS or Bootstrap recommendation to resolve the flaw")

class UIAuditResponse(BaseModel):
    overall_score: int = Field(..., ge=0, le=100, description="Overall UX score between 0 and 100")
    scores: Dict[str, int] = Field(
        ...,
        description="Category breakdown scores: contrast, hierarchy, spacing, responsiveness (each 0-100)"
    )
    critiques: List[CritiqueItem] = Field(..., description="List of specific design critiques")
    redesigned_html: str = Field(
        ...,
        description="A complete, self-contained HTML5 document styled with Bootstrap 5 CDN link"
    )
