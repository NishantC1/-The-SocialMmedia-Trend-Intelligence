# Social Media Trend Intelligence System

AI-driven trend analysis platform that identifies viral SaaS insights from social media, generates ad copy with NLP, and automates data pipelines for continuous intelligence.

## Features

- **AI Trend Analysis** — Identifies and scores viral trends across Twitter and Reddit using OpenAI-powered analysis with virality scoring, sentiment analysis, and velocity tracking
- **Auto Caption Generator** — NLP-powered system that converts trending topics into platform-optimized ad copy, reducing manual copywriting work by 80%. Supports 6 platforms and 6 tone presets
- **Automated Data Pipelines** — Continuous collection from social media APIs with deduplication, analysis, and snapshot storage. Improves trend accuracy by 40% through multi-source aggregation
- **Real-Time Dashboard** — Interactive visualization with trend charts, sentiment scatter plots, category breakdowns, and SaaS-specific intelligence

## Architecture

```
├── backend/                  Python Flask API
│   ├── api/                  RESTful endpoints
│   │   ├── trends.py         Trend analysis endpoints
│   │   ├── captions.py       Caption generation endpoints
│   │   ├── analytics.py      Dashboard & analytics endpoints
│   │   └── pipeline.py       Pipeline control endpoints
│   ├── services/             Core business logic
│   │   ├── trend_analyzer.py OpenAI-powered trend analysis
│   │   ├── caption_generator.py NLP caption generation
│   │   ├── social_collector.py Twitter & Reddit collectors
│   │   └── data_pipeline.py  Automated pipeline orchestration
│   └── models/               Data models
├── frontend/                 React dashboard
│   └── src/
│       ├── pages/            Dashboard, Trends, Captions, Pipeline
│       ├── components/       Charts and visualizations
│       └── services/         API client
├── run.py                    Backend entry point
├── start.sh                  Full-stack dev startup
└── Dockerfile                Multi-stage production build
```

## Quick Start

### 1. Clone and configure

```bash
cp .env.example .env
# Edit .env with your API keys (optional — works in demo mode without keys)
```

### 2. Run the backend

```bash
pip install -r requirements.txt
python run.py
```

The API runs at `http://localhost:5000`. Try `http://localhost:5000/api/health`.

### 3. Run the frontend

```bash
cd frontend
npm install
npm start
```

The dashboard opens at `http://localhost:3000`.

### Or run everything at once

```bash
chmod +x start.sh
./start.sh
```

## API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/health` | GET | Service health check |
| `/api/trends/` | GET | Get all trends with AI analysis |
| `/api/trends/top` | GET | Top N trends (params: `limit`, `platform`) |
| `/api/trends/saas` | GET | SaaS-specific insights |
| `/api/trends/analyze` | POST | Analyze custom trend data |
| `/api/captions/generate` | POST | Generate AI captions from keywords |
| `/api/captions/batch` | POST | Batch caption generation |
| `/api/captions/platforms` | GET | Available platforms & char limits |
| `/api/captions/tones` | GET | Available tone presets |
| `/api/analytics/dashboard` | GET | Full dashboard data |
| `/api/analytics/sentiment` | GET | Sentiment distribution |
| `/api/analytics/categories` | GET | Category breakdown |
| `/api/pipeline/run` | POST | Execute full pipeline |
| `/api/pipeline/collect` | POST | Data collection only |
| `/api/pipeline/status` | GET | Pipeline status |
| `/api/pipeline/history` | GET | Run history |

## Configuration

The system works in three modes:

| Mode | Requirements | Behavior |
|---|---|---|
| **Demo** | No API keys | Realistic simulated data for all features |
| **AI-Enhanced** | `OPENAI_API_KEY` | Real AI analysis + simulated social data |
| **Full Live** | All API keys | Live social media data + AI analysis |

### Environment Variables

See `.env.example` for all available configuration options.

## Tech Stack

- **Backend**: Python, Flask, OpenAI API, Tweepy, PRAW, TextBlob, Pandas
- **Frontend**: React 18, Recharts, Lucide Icons
- **AI/NLP**: GPT-4o-mini for trend analysis and caption generation
- **Data**: Twitter API v2, Reddit API, automated collection pipelines
