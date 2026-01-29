from pydantic import BaseModel, Field
from typing import Any, Dict


class ParseRequest(BaseModel):
    """Request schema for the /api/parse endpoint."""
    raw_text: str = Field(..., description="The unstructured text to parse")
    target_fields: str = Field(..., description="Comma-separated list of fields to extract")


class ParseResponse(BaseModel):
    """Response schema for the /api/parse endpoint."""
    extracted_data: Dict[str, Any] = Field(..., description="Extracted structured data as JSON")
    success: bool = Field(default=True, description="Whether the parsing was successful")
    error: str = Field(default=None, description="Error message if parsing failed")
