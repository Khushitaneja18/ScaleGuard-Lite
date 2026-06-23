# ScaleGuard Lite

ScaleGuard Lite is an AI-powered distributed system simulator that helps engineers understand how large-scale software systems behave under various traffic spikes and failures. Inspired by observability platforms like Datadog and CloudWatch, it is a portfolio-grade observability platform designed with a clean architecture and a highly polished UI.

It provides an interactive architecture builder, a traffic simulator, real-time metrics dashboards, a persistent simulation run history, and an automated AI incident analysis powered by the Gemini 1.5 Pro model.

## Features

- **System Architecture Builder**: Drag-and-drop interface using React Flow to design your system architecture (Load Balancers, APIs, Databases, Caches, Queues).
- **Traffic Simulator**: Inject synthetic traffic levels (Low, Medium, High, Viral) and failure scenarios (DB Slowdown, API Timeout, Cache Failure, Service Crash).
- **Metrics Dashboard**: Visualize simulated Request Latency, Error Rates, CPU Usage, and Throughput using Recharts.
- **Simulation History**: Automatically saves every run to MongoDB. Compare past runs, their configuration, and top-level metrics in the Run History dashboard.
- **AI Incident Analysis**: Automatically generate a root cause analysis, impact report, and recommended fixes based on the real simulated metrics and architecture using the Gemini API.
- **Professional UI/UX**: Uses a robust dark-mode design system with glassmorphism, responsive grid layouts, and custom Toast notifications for all API interactions.

## Architecture

**Frontend Layer**
- React + Vite SPA
- React Flow (Canvas)
- Recharts (Data Viz)
- State management & modular components

**Backend Layer**
- FastAPI Framework
- Pydantic Data Models
- Modular Database Service (`database.py`)
- Simulation & AI Services (`services.py`)

**Data & AI Layer**
- MongoDB (Stores Architecture nodes, Simulation runs, and AI reports)
- Google Generative AI (Gemini 1.5 Pro SRE Analysis)

## Prerequisites

- **Node.js** (v18+) and npm
- **Python** (3.9+)
- **MongoDB** (Local instance or MongoDB Atlas)
- **Gemini API Key** (from Google AI Studio)

## Setup Instructions

### 1. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file (you can copy `.env.example`):
   ```bash
   cp .env.example .env
   ```
5. Edit the `.env` file and add your `GEMINI_API_KEY` and `MONGO_URI`.
6. Start the FastAPI server:
   ```bash
   uvicorn main:app --reload
   ```

### 2. Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file (you can copy `.env.example`):
   ```bash
   cp .env.example .env
   ```
   *(Ensure `VITE_API_URL` points to your backend, usually `http://localhost:8000/api`)*
4. Start the development server:
   ```bash
   npm run dev
   ```

## API Endpoints

- `GET /` - Health check and DB status.
- `POST /api/architecture` - Saves a new system architecture to DB.
- `GET /api/architecture/{id}` - Retrieves a saved architecture.
- `POST /api/simulate` - Runs a simulation, saves the `SimulationRecord` to DB, and returns metrics.
- `GET /api/simulations` - Fetches the 50 most recent simulation runs.
- `POST /api/analyze` - Sends the `SimulationRecord` to Gemini for SRE analysis and updates the DB record with the report.

## Error Handling & Resiliency

The application is built to degrade gracefully:
- **Missing MongoDB**: You can still build architectures and run simulations in memory; a warning toast will notify you that history is not saving.
- **Missing Gemini API Key**: The simulation works, but AI analysis will return a missing configuration warning.
- **Backend Down**: The frontend displays non-intrusive error Toast notifications rather than breaking the UI.
