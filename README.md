# Asset Manager AI Copilot 🚀

> AI-powered financial asset analysis with RAG + Intelligent Tools

An intelligent Asset Management system that combines Retrieval-Augmented Generation (RAG) with specialized financial tools to provide real-time investment insights, risk assessments, and portfolio recommendations.

## 🎯 Features

### Core Capabilities
- **🔍 RAG Pipeline**: Semantic search across financial assets using vector embeddings
- **🤖 LangGraph Agent**: Multi-node workflow with intelligent routing and clarification
- **🛠️ Financial Tools**: Automated calculations and analysis for investment decision-making
- **📊 Visualization**: Real-time charts (Line, Bar, Pie) embedded in responses
- **💬 Chat Interface**: Next.js frontend with persistent session management
- **🔌 LLM Agnostic**: Supports multiple LLM providers (OpenAI, Groq, Anthropic, Google, etc.)

### Intelligent Tools

** Generic Tools**
- Tavily Web Search tool
- basic rag tool

**📐 Calculation Tools**
- `calculate_growth_rate` - YoY/QoQ growth percentages
- `compare_metrics` - Cross-asset performance comparisons
- `calculate_average` - Average calculations across portfolios
- `calculate_total` - Revenue/profit aggregations
- `identify_top_performers` - Asset rankings by metrics
- `calculate_percentage_change` - Period-over-period changes

**🎯 Analysis Tools**
- `recommend_action` - BUY/SELL/HOLD recommendations with reasoning
- `analyze_trend` - Performance trend identification
- `assess_risk` - Multi-factor risk scoring
- `compare_sectors` - Sector-level performance analysis
- `portfolio_optimization_suggestion` - Portfolio rebalancing advice

## 🏗️ Architecture

```
                                    User Query
                                         ↓
┌────────────────────────────────────────────────────────────────┐
│                         Frontend (Next.js)                      │
│                    - Chat Interface                             │
│                    - Session Management                         │
│                    - Visualization Rendering                    │
└────────────────────────────────┬───────────────────────────────┘
                                 │ HTTP POST
                                 ↓
┌────────────────────────────────────────────────────────────────┐
│                      Backend (FastAPI)                          │
│                    /api/v1/query endpoint                       │
└────────────────────────────────┬───────────────────────────────┘
                                 │
                                 ↓
┌────────────────────────────────────────────────────────────────┐
│                    LangGraph Agent Workflow                     │
│                                                                 │
│                     ┌──────────────┐                           │
│                     │ Filter Node  │                           │
│                     │              │                           │
│                     │ • Query KB   │                           │
│                     │ • Check Data │                           │
│                     │ • Route      │                           │
│                     └──────┬───────┘                           │
│                            │                                   │
│              ┌─────────────┴──────────────┐                   │
│              │                             │                   │
│     Insufficient Data          Needs Clarification            │
│              │                             │                   │
│              ↓                             ↓                   │
│   ┌──────────────────┐          ┌──────────────┐             │
│   │  Web Search Node │          │ Clarify Node │             │
│   │                  │          │              │             │
│   │  • Tavily API    │          │ • Request    │             │
│   │  • Real-time     │          │   Missing    │             │
│   │    Data          │          │   Info       │             │
│   └────────┬─────────┘          └──────────────┘             │
│            │                                                   │
│            └──────────┬────────────────────────────────────┐  │
│                       │ Sufficient Data                     │  │
│                       ↓                                     │  │
│            ┌────────────────────────────┐                  │  │
│            │     Generate Node          │◀─────────────────┘  │
│            │                            │                     │
│            │  • LLM with Tool Binding   │                     │
│            │  • Auto-select Tools       │                     │
│            │  • Execute Calculations    │                     │
│            │  • Synthesize Response     │                     │
│            └────────┬───────────────────┘                     │
│                     │                                         │
│                     ↓                                         │
│            ┌────────────────┐                                │
│            │ Plot Figure    │                                │
│            │ Node           │                                │
│            │                │                                │
│            │ • Extract      │                                │
│            │   Charts       │                                │
│            │ • Format Data  │                                │
│            └────────────────┘                                │
│                                                               │
└───────┬───────────────────────────────────┬──────────────────┘
        │                                   │
        ↓                                   ↓
┌─────────────────┐              ┌─────────────────────┐
│   Vector Store  │              │  Financial Tools    │
│   (ChromaDB)    │              │                     │
│                 │              │  • Calculations     │
│  • Embeddings   │              │  • Analysis         │
│  • Semantic     │              │  • Recommendations  │
│    Search       │              │  • Risk Assessment  │
└─────────────────┘              └─────────────────────┘
```

### Workflow Logic
1. **Filter Node**: Queries vector database → Evaluates data sufficiency → Routes to appropriate node
2. **Clarify Node**: Requests missing information when context is insufficient
3. **Generate Node**: LLM automatically selects and executes relevant tools → Synthesizes comprehensive answer
4. **Plot Figure Node**: Extracts visualization data from response → Formats charts
5. **Web Search Node**: Fallback to real-time web search for external data

## 🚀 Quick Start

### Prerequisites
- Python 3.12+
- Node.js 18+
- ChromaDB (vector database)
- LLM API Key (OpenAI, Groq, Anthropic, or Google)
- Embedding Provider API Key

### 1. Clone & Setup Environment

```bash
git clone <repository-url>
cd MclarenSS-Zero-Shot
```

Create `.env` in `backend/`:
```bash
# LLM Provider (choose one: openai, groq, anthropic, google)
LLM_PROVIDER_NAME=your_provider
OPENAI_API_KEY=your_key_here
# or GROQ_API_KEY=your_key_here
# or ANTHROPIC_API_KEY=your_key_here
# or GOOGLE_API_KEY=your_key_here

# Embeddings
GOOGLE_API_KEY=your_embedding_key_here

# Client URL for Chroma DB
CHROMA_CLIENT_URL=http://localhost:3306

# Web Search (optional)
TAVILY_API_KEY=your_tavily_key_here

# Database
MONGO_URI=mongodb://localhost:27017
MONGO_DB_NAME=asset_manager
```

### 2. Start ChromaDB

Run ChromaDB server (choose one method):
```bash
# Method 1: Docker
docker run -p 3306:8000 chromadb/chroma

# Method 2: Python package
pip install chromadb
chroma run --host localhost --port 3306
```

### 3. Install Backend Dependencies

```bash
cd backend
uv sync  # or pip install -e .
```

### 4. Ingest Dataset

```bash
cd database/vectorstore
PYTHONPATH=/path/to/MclarenSS-Zero-Shot python ingestion.py
```

Output: `✓ Successfully added documents to vector store`

### 5. Start Backend Server

```bash
./entrypoint.sh
```

Server runs at: `http://localhost:8000`

### 6. Start Frontend (Optional)

```bash
cd frontend/ai-chatbot
npm install
npm dev
```

Frontend runs at: `http://localhost:3000`

## 🎯 Asset Management (CRUD Operations)

The system includes a full-featured asset management module with CRUD operations, portfolio dashboard, and real-time price updates.

### Features
- **Create Assets**: Add stocks, cryptocurrencies, ETFs, and commodities
- **View Assets**: List all assets with filtering and sorting
- **Edit Assets**: Update asset prices and quantities
- **Delete Assets**: Remove assets from portfolio
- **Portfolio Dashboard**: Real-time visualization with charts
- **Price Refresh**: Fetch latest prices from CoinGecko API

### Asset Management Endpoints

#### Create Asset
```bash
POST /api/v1/assets
Content-Type: application/json

{
  "name": "Apple Inc.",
  "symbol": "AAPL",
  "quantity": 10,
  "purchase_price": 150.25,
  "current_price": 175.50,
  "category": "stock"
}
```

#### List Assets
```bash
GET /api/v1/assets?skip=0&limit=50&category=stock
```

#### Get Single Asset
```bash
GET /api/v1/assets/{asset_id}
```

#### Update Asset
```bash
PUT /api/v1/assets/{asset_id}
Content-Type: application/json

{
  "quantity": 15,
  "current_price": 180.00
}
```

#### Delete Asset
```bash
DELETE /api/v1/assets/{asset_id}
```

#### Get Portfolio Summary
```bash
GET /api/v1/portfolio/summary
```

Response includes: total_value, asset_count, category breakdown, top performers, gain/loss metrics.

#### Refresh Prices
```bash
POST /api/v1/assets/refresh-prices
```

Uses CoinGecko API for cryptocurrencies and supports Alpha Vantage for stocks.

### Asset Management UI

Access the asset management features:
- **Assets List**: http://localhost:3000/assets
- **Create Asset**: http://localhost:3000/assets/create
- **Edit Asset**: http://localhost:3000/assets/{asset_id}
- **Portfolio Dashboard**: http://localhost:3000/portfolio

## 📖 Usage Examples

### Example Queries

```bash
# Risk Assessment
"What is the risk level of my Ship Finance portfolio?"
→ Uses assess_risk tool → Returns risk score with detailed reasoning

# Performance Analysis
"What is the average profit margin across my aviation assets?"
→ Uses calculate_average tool → Returns metrics with context

# Investment Recommendation
"Should I invest in commercial real estate in Tokyo?"
→ Uses recommend_action tool → Returns BUY/HOLD/SELL with analysis

# Trend Analysis
"How are my venture capital investments performing over time?"
→ Uses analyze_trend tool → Returns trend insights

# Portfolio Optimization
"How should I rebalance my portfolio with current allocation?"
→ Uses portfolio_optimization_suggestion → Returns rebalancing advice
```

### API Endpoint

```bash
POST http://localhost:8000/api/v1/chat/ask
Content-Type: application/json

{
  "question": "What are the top performing assets in my portfolio?"
  "chat_id": "<chat_id>"
}
```

Response:
```json
{
  "answer": "Based on the data...",
  "sources": [...],
  "graphs": [{"type": "BarGraph", "data": {...}}]
}
```

## 📁 Project Structure

```
SocialBoosterMedia-MAIN/
├── backend/
│   ├── agent/
│   │   ├── rag/
│   │   │   ├── graph.py         # LangGraph workflow
│   │   │   ├── nodes.py         # Agent nodes (filter, generate, etc.)
│   │   │   ├── state.py         # State schema
│   │   │   └── prompts.py       # System prompts
│   │   └── tools/
│   │       ├── calculations.py  # Calculation tools
│   │       ├── analysis.py      # Analysis tools
│   │       └── web_search.py    # Web search integration
│   ├── database/
│   │   ├── mongodb/
│   │   │   ├── connection.py    # MongoDB async client
│   │   │   ├── models.py        # Pydantic models (Asset, Portfolio, Chat)
│   │   │   ├── utils.py         # Repository classes (CRUD operations)
│   │   │   └── price_update.py  # Third-party price API integration
│   │   └── vectorstore/
│   │       ├── vectorstore.py   # ChromaDB client wrapper
│   │       └── ingestion.py     # JSON/PDF ingestion
│   ├── data/
│   │   ├── asset_portfolio.json # Sample dataset
│   │   └── generate_dataset.py  # Dataset generator
│   ├── main.py                  # FastAPI server with all endpoints
│   ├── pyproject.toml           # Dependencies
│   └── .env.example             # Environment variables template
├── frontend/ai-chatbot/
│   ├── app/
│   │   ├── (chat)/
│   │   │   └── chat/            # Chat interface
│   │   ├── assets/
│   │   │   ├── page.tsx         # Assets list
│   │   │   ├── create/page.tsx  # Create asset form
│   │   │   └── [id]/page.tsx    # Edit asset form
│   │   ├── portfolio/
│   │   │   └── page.tsx         # Portfolio dashboard with charts
│   │   └── components/
│   │       ├── header.tsx       # Navigation header
│   │       └── ui/              # Radix UI components
│   ├── lib/
│   │   ├── api-types.ts         # API client functions & types
│   │   └── utils.ts             # Utility functions
│   ├── .env.example             # Environment variables template
│   └── package.json
├── .github/
│   └── copilot-instructions.md  # AI agent guidelines
├── docker-compose.yaml          # MongoDB & ChromaDB setup
├── entrypoint.sh                # Backend starter script
└── README.md
```

## 🚀 Deployment

### Prerequisites
- GitHub repository (public or private)
- MongoDB Atlas account (free tier available)
- Vercel account (for frontend)
- Railway or Render account (for backend)

### Backend Deployment (Railway/Render)

1. **Set up MongoDB Atlas**
   - Create cluster at https://www.mongodb.com/cloud/atlas
   - Get connection string: `mongodb+srv://user:password@cluster.mongodb.net/dbname`

2. **Deploy to Railway**
   ```bash
   # Install Railway CLI
   npm i -g @railway/cli
   
   # Login and deploy
   railway login
   railway init
   railway up
   ```

3. **Configure Environment Variables** in Railway dashboard:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `LLM_PROVIDER_NAME`: openai, groq, etc.
   - `OPENAI_API_KEY`: Your LLM API key
   - `TAVILY_API_KEY`: Web search API key
   - `CORS_ORIGINS`: Your frontend deployment URL

4. **Alternative: Deploy to Render**
   - Connect GitHub repository to Render
   - Set environment variables in dashboard
   - Deploy will happen automatically on push

### Frontend Deployment (Vercel)

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Add CRUD features and deployment"
   git push origin main
   ```

2. **Deploy to Vercel**
   - Go to https://vercel.com
   - Click "New Project"
   - Import your GitHub repository
   - Select `frontend/ai-chatbot` as root directory
   - Add environment variable: `NEXT_PUBLIC_API_URL=<your-backend-url>`
   - Deploy

3. **Verify Deployment**
   - Frontend: `https://your-project.vercel.app`
   - Test CRUD operations at `/assets`, `/portfolio`

### Live Deployment Checklist
- [ ] Backend API running at stable URL
- [ ] MongoDB Atlas connection working
- [ ] Frontend connecting to backend API
- [ ] CRUD operations working (Create → Read → Update → Delete)
- [ ] Portfolio dashboard showing real data
- [ ] Price refresh from CoinGecko working
- [ ] Chat interface still functional
- [ ] All environment variables configured

## 🔧 Configuration

### Supported LLM Providers
The system is LLM-agnostic and supports multiple providers:
- **OpenAI** (GPT-4, GPT-3.5)
- **Groq** (LLaMA, Mixtral models)
- **Anthropic** (Claude)
- **Google** (Gemini)

Configure via `LLM_PROVIDER_NAME` environment variable.

### Embeddings
- Default: OpenAI embeddings
- Configurable for other embedding providers
- Dimension: 768

### Vector Database
- ChromaDB for semantic search
- Chunk Size: 1000 tokens
- Chunk Overlap: 200 tokens

### Third-Party APIs
- **Prices**: CoinGecko (crypto), Alpha Vantage (stocks)
- **Web Search**: Tavily Search API
- **Embeddings**: OpenAI Embeddings

## 🔗 Tech Stack

- **Framework**: LangGraph, LangChain
- **Backend**: FastAPI, Python 3.12, Motor (async MongoDB)
- **Frontend**: Next.js 16, TypeScript, Tailwind CSS
- **Vector DB**: ChromaDB
- **Database**: MongoDB (async with Motor driver)
- **Charts**: Recharts
- **UI Components**: Radix UI
- **LLM**: Multi-provider support (OpenAI, Groq, Anthropic, Google)
- **APIs**: CoinGecko, Tavily, Alpha Vantage


