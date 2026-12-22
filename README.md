# MediSync 360

**Tagline:** *Don't Just Find the Nearest Hospital. Find the Hospital Ready to Save a Life.*

Intelligent Emergency Hospital Coordination & Golden-Hour Ambulance Routing Platform built with **Next.js (App Router)**, **FastAPI**, **Neon PostgreSQL (SQLAlchemy)**, **Firebase Auth**, **Leaflet + OSRM (MonsoonShield)**, **Recharts**, and **Google Gemini AI**.

---

## Architecture

- **Frontend (`/app`, `/components`, `/lib`)**: Next.js 15 App Router, Framer Motion animations, Lucide icons, Recharts analytics, Leaflet/OpenStreetMap + OSRM routing, Firebase Auth + Demo Role Workspaces.
- **Backend (`/backend`)**: FastAPI + SQLAlchemy ORM + PostgreSQL (`12` relational tables: `users`, `hospitals`, `hospital_resources`, `specialists`, `ambulances`, `emergencies`, `hospital_recommendations`, `hospital_acceptance_requests`, `ambulance_locations`, `emergency_pre_alerts`, `route_history`, `audit_logs`).
- **Deterministic Readiness Engine (`backend/matching.py`)**: Checks mandatory specialist, ICU, ventilator, and equipment requirements before computing weighted scores (Specialist 25%, ICU 25%, ER Beds 15%, Equipment 15%, Confirmation 10%, Freshness 10%).
- **Gemini AI (`backend/ai_service.py`)**: Generates structured, minimum-necessary ER pre-alerts and recommendation explanations without diagnosing or inventing data.

---

## Environment Variables

### Frontend (`.env.local`)
- `NEXT_PUBLIC_API_URL` (e.g. `http://localhost:8000` or your Render backend URL)
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

### Backend (`backend/.env`)
- `PORT=8000`
- `HOST=0.0.0.0`
- `DATABASE_URL` (PostgreSQL connection string)
- `GEMINI_API_KEY`
- `GEMINI_MODEL`

---

## Local Setup

```bash
# 1. Backend (FastAPI)
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000

# 2. Frontend (Next.js)
npm install --legacy-peer-deps
npm run dev
```

- Frontend: http://localhost:3000
- Backend Swagger Docs: http://localhost:8000/docs

---

## Demo Notice
All hospital capacities, ambulance positions, and Mumbai monsoon flood zones in this prototype are **simulated demonstration data** for Singularity 2.0 (Team Rock&Roll, Lokmanya Tilak College of Engineering). In a real emergency in Maharashtra, call **108**.
