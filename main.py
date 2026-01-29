import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Any, Dict, Optional
import instructor
from openai import OpenAI
import json
from dotenv import load_dotenv

from schemas import ParseRequest, ParseResponse

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="TerraParse API",
    description="Convert unstructured text to structured JSON using AI",
    version="1.0.0"
)

# Configure CORS to allow Webflow frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for Webflow
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize OpenAI client with instructor patch
openai_api_key = os.getenv("OPENAI_API_KEY")
if not openai_api_key:
    raise ValueError("OPENAI_API_KEY environment variable not set")

client = instructor.patch(OpenAI(api_key=openai_api_key))


@app.get("/health", tags=["Health"])
async def health_check():
    """Health check endpoint for deployment verification."""
    return {
        "status": "healthy",
        "service": "TerraParse API",
        "version": "1.0.0"
    }


@app.post("/api/parse", response_model=ParseResponse, tags=["Parsing"])
async def parse_text(request: ParseRequest) -> ParseResponse:
    """
    Parse unstructured text and extract target fields into structured JSON.
    
    - **raw_text**: The unstructured text to parse (e.g., email, invoice, document)
    - **target_fields**: Comma-separated field names to extract (e.g., "Client Name, Total Cost, Date")
    
    Returns structured JSON with extracted data.
    """
    try:
        # Validate inputs
        if not request.raw_text or not request.raw_text.strip():
            raise HTTPException(status_code=400, detail="raw_text cannot be empty")
        
        if not request.target_fields or not request.target_fields.strip():
            raise HTTPException(status_code=400, detail="target_fields cannot be empty")
        
        # Parse target fields
        fields_list = [f.strip() for f in request.target_fields.split(",")]
        
        # Create dynamic Pydantic model for extracted data
        field_definitions = {field: (Optional[str], None) for field in fields_list}
        DynamicExtractedData = type("ExtractedData", (BaseModel,), {
            "__annotations__": {field: Optional[str] for field in fields_list}
        })
        
        # Prepare the prompt
        prompt = f"""Extract the following fields from the provided text and return them as structured JSON.

Fields to extract: {', '.join(fields_list)}

Text to parse:
{request.raw_text}

Return a JSON object with the extracted values. Use null for any fields you cannot find. Be precise and extract only factual information from the text."""
        
        # Call OpenAI with instructor to enforce JSON structure
        response = client.messages.create(
            model="gpt-4o-mini",
            max_tokens=1024,
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
        )
        
        # Parse the response content
        response_text = response.content[0].text if response.content else "{}"
        
        # Try to extract JSON from response
        try:
            extracted_json = json.loads(response_text)
        except json.JSONDecodeError:
            # If response isn't pure JSON, try to find JSON in the response
            import re
            json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
            if json_match:
                extracted_json = json.loads(json_match.group())
            else:
                extracted_json = {field: None for field in fields_list}
        
        # Ensure all requested fields are in the response
        for field in fields_list:
            if field not in extracted_json:
                extracted_json[field] = None
        
        return ParseResponse(
            extracted_data=extracted_json,
            success=True,
            error=None
        )
    
    except HTTPException:
        raise
    except Exception as e:
        return ParseResponse(
            extracted_data={},
            success=False,
            error=f"Parsing error: {str(e)}"
        )


@app.options("/{full_path:path}")
async def options_handler(full_path: str):
    """Handle CORS preflight requests."""
    return JSONResponse(content={}, status_code=200)


@app.get("/", tags=["Info"])
async def root():
    """Root endpoint with API information."""
    return {
        "name": "TerraParse API",
        "description": "Headless AI service for converting unstructured text to JSON",
        "endpoints": {
            "health": "/health",
            "parse": "/api/parse",
        },
        "docs": "/docs"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
