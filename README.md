# TerraParse API

A headless AI service that converts unstructured text to structured JSON using OpenAI and FastAPI. Perfect for integrating with Webflow or any frontend framework.

## Features

- 🤖 AI-powered text extraction using OpenAI's GPT-4
- 📋 Dynamic field extraction (specify which fields you need)
- 🚀 FastAPI backend with automatic API documentation
- 🔌 CORS-enabled for frontend integration
- ✨ Vanilla JavaScript bridge for Webflow integration

## Tech Stack

- **Backend:** FastAPI, Uvicorn, Instructor, Pydantic
- **AI:** OpenAI API (GPT-4o-mini)
- **Deployment:** Railway, Render, or any Python host
- **Frontend Bridge:** Vanilla JavaScript (no dependencies)

## Setup

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/terraparse-backend.git
cd terraparse-backend
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
OPENAI_API_KEY=sk-your-api-key-here
```

### 4. Run Locally

```bash
uvicorn main:app --reload
```

Visit `http://localhost:8000/docs` for the interactive API documentation.

## Deployment

### Railway (Recommended)

1. Push this repository to GitHub
2. Go to [Railway.app](https://railway.app)
3. Create a new project → "Deploy from GitHub"
4. Select your repository
5. Add environment variable: `OPENAI_API_KEY` with your OpenAI API key
6. Railway will auto-detect and deploy

### Render

1. Go to [render.com](https://render.com)
2. Create new Web Service → "Connect GitHub repo"
3. Set start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Add environment variable: `OPENAI_API_KEY`
5. Deploy

## API Endpoints

### `POST /api/parse`

Extract structured data from unstructured text.

**Request:**
```json
{
  "raw_text": "Invoice from John Doe for $1,500 dated January 29, 2026",
  "target_fields": "Client Name, Amount, Date"
}
```

**Response:**
```json
{
  "extracted_data": {
    "Client Name": "John Doe",
    "Amount": "$1,500",
    "Date": "January 29, 2026"
  },
  "success": true,
  "error": null
}
```

### `GET /health`

Health check endpoint.

### `GET /`

API information endpoint.

## Frontend Integration (Webflow)

Use the `webflow_glue.js` script to integrate with Webflow:

1. Update the `API_URL` in `webflow_glue.js` with your deployed backend URL
2. Go to Webflow → Page Settings → Custom Code
3. Paste the script in "Before `</body>` tag"
4. Ensure your Webflow elements have these IDs:
   - `input-text` (textarea for raw text)
   - `target-fields` (input field for target fields)
   - `submit-btn` (submit button)
   - `output-result` (output display area)
   - `loading-spinner` (loading indicator)

## Example Usage

```bash
curl -X POST http://localhost:8000/api/parse \
  -H "Content-Type: application/json" \
  -d '{
    "raw_text": "Order #12345 placed by Alice Smith on 2026-01-29 for $299.99",
    "target_fields": "Order ID, Customer Name, Date, Total"
  }'
```

## License

MIT
