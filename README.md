# HireSense AI — AI Recruitment Copilot

Intelligent Candidate Discovery & Ranking for the Redrob Challenge.

## Architecture

```
Job Description + Candidates
        ↓
Sentence Transformer Embeddings (all-MiniLM-L6-v2)
        ↓
FAISS Inner-Product Search (Top-K retrieval)
        ↓
Hybrid Re-Ranking:
  • Semantic Similarity   40%
  • Technical Match       20%
  • Career History        10%
  • Experience Match      10%
  • Behavioral Signals    10%
  • Education              5%
  • Certifications         5%
        ↓
Human-like AI Explanations
        ↓
Ranked Top-100 + submission.csv
```

## Folder Structure

```
redrob/
├── backend/
│   ├── app/
│   │   ├── api/          # FastAPI routes
│   │   ├── models/       # Pydantic schemas
│   │   ├── services/     # AI pipeline services
│   │   └── utils/        # Config, logging, text builder
│   ├── data/             # Sample data
│   ├── tests/            # Unit tests
│   ├── requirements.txt
│   └── .env
└── frontend/
    ├── src/
    │   ├── pages/        # Landing, Upload, Rankings, CandidateDetail, Analytics
    │   ├── components/   # Navbar, ScoreBar
    │   └── api.js        # Axios client
    └── vite.config.js
```

## Quick Start

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

### Run Tests

```bash
cd backend
pytest tests/ -v
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /upload/job/text | Upload JD as JSON body |
| POST | /upload/job | Upload JD as file |
| POST | /upload/candidates | Upload candidate JSON/JSONL |
| POST | /rank | Run AI ranking pipeline |
| GET | /rankings | Get last ranking results |
| GET | /candidate/{id} | Get candidate detail + rank |
| GET | /analytics | Get analytics data |
| GET | /download/submission | Download submission.csv |
| GET | /health | Health check |

## Usage Flow

1. Open http://localhost:5173
2. Go to **Upload** page
3. Fill in the Job Description form
4. Upload your candidates JSON/JSONL file
5. Click **Run AI Ranking**
6. View results in **Rankings** dashboard
7. Download `submission.csv` for challenge submission

## Sample Data

A sample candidates file is at `backend/data/sample_candidates.json`.

## Environment Variables

Edit `backend/.env` to adjust scoring weights:

```
WEIGHT_SEMANTIC=0.40
WEIGHT_TECHNICAL=0.20
WEIGHT_CAREER=0.10
WEIGHT_EXPERIENCE=0.10
WEIGHT_BEHAVIOR=0.10
WEIGHT_EDUCATION=0.05
WEIGHT_CERTIFICATIONS=0.05
```
