# Smart Agriculture AI Platform 🌾🤖

A production-ready web application for farmers providing agricultural insights, real-time weather field analysis, persistent analysis history, explainable AI/ML irrigation decision support, and authenticated farmer dashboards.

---

## 📁 Project Structure

```text
Smart-Agriculture-AI/
│
├── frontend/             # React.js web application (Vite)
│   ├── src/
│   │   ├── pages/        # Dashboard, Login, Signup, VerifyEmail
│   │   ├── components/   # AnalysisHistory, DashboardSummary, UserProfile, RealWeatherForm, etc.
│   │   └── services/     # API client & auth token management
├── backend/              # Python FastAPI backend server
│   ├── app/
│   │   ├── routes/       # Auth, AI, Weather, History, Dashboard routers
│   │   ├── services/     # WeatherService, FieldAnalysisService, AIService, AuthService
│   │   ├── database.py   # SQLite connection & SQLAlchemy engine
│   │   ├── models.py     # User & FieldAnalysisHistory ORM models
│   │   └── main.py       # FastAPI application entrypoint
│   ├── requirements.txt  # Backend dependencies
│   └── venv/             # Python virtual environment
├── ml/                   # Machine learning model scripts & artifacts
├── data/                 # SQLite database & synthetic sample datasets
├── docs/                 # Platform documentation
└── tests/                # Automated pytest test suite
```

---

## ⚡ Quick Start Guide (Local Setup)

### Prerequisites
- **Python**: Version 3.10+ (Tested on Python 3.13.5)
- **Node.js**: Version 18+ (Tested on Node 24.14.0)

---

### 1. Run the Backend (FastAPI)

1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Activate the Python virtual environment:
   - **Windows (PowerShell)**:
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   - **Linux / macOS**:
     ```bash
     source venv/bin/activate
     ```

3. Start the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

4. Verify the backend is running:
   - **Health Check Endpoint**: [http://127.0.0.1:8000/api/health](http://127.0.0.1:8000/api/health)
   - **Interactive API Documentation (Swagger)**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

---

### 2. Run the Frontend (React + Vite)

1. Open a **new** terminal window and navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Install dependencies (if not already installed):
   ```bash
   npm install
   ```

3. Start the Vite React development server:
   ```bash
   npm run dev
   ```

4. Open your browser and visit:
   - **Frontend App**: [http://localhost:5173](http://localhost:5173)

---

## 🔌 API Endpoints Summary

| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | No | System health check |
| `POST` | `/api/auth/signup` | No | Farmer account registration |
| `POST` | `/api/auth/login` | No | Authenticate user & issue JWT token |
| `GET` | `/api/auth/me` | Yes | Get authenticated farmer profile |
| `GET` | `/api/weather/current` | No | Get live weather metrics for lat/lon |
| `POST` | `/api/ai/irrigation-recommendation` | No | ML model recommendation (manual inputs) |
| `POST` | `/api/ai/field-analysis` | Yes | Real-weather analysis & automatic history save |
| `GET` | `/api/history/field-analysis` | Yes | Get farmer's analysis history |
| `GET` | `/api/history/field-analysis/{id}` | Yes | Get single history record details |
| `DELETE`| `/api/history/field-analysis/{id}` | Yes | Delete history record |
| `GET` | `/api/dashboard/summary` | Yes | Get farmer dashboard summary metrics |

---

## 🛠️ Technology Stack
- **Frontend**: React 19, Vite, Vanilla CSS Glassmorphism Design System
- **Backend**: Python 3.13, FastAPI, Uvicorn, SQLAlchemy ORM, SQLite
- **Authentication**: JWT Tokens, HMAC-SHA256 Password Hashing
- **External Integration**: Open-Meteo REST Weather API
- **Testing**: Pytest & FastAPI TestClient
