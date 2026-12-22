# MediSync 360

**Tagline:** *Don't Just Find the Nearest Hospital. Find the Hospital Ready to Save a Life.*

Intelligent Emergency Hospital Coordination & Golden-Hour Ambulance Routing Platform.

---

## Project Structure

- **`frontend/`** — Next.js App Router, React, Framer Motion, Lucide Icons, Recharts, Leaflet + OSRM (MonsoonShield), Firebase Auth (`.env.local` lives inside `frontend/`)
- **`backend/`** — FastAPI, SQLAlchemy ORM, Neon PostgreSQL, Google Gemini Pre-Alerts, Deterministic Readiness Engine (`.env` lives inside `backend/`)

---

## Local Development

```bash
# 1. Backend (port 8000)
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000

# 2. Frontend (port 3000)
cd frontend
npm install --legacy-peer-deps
npm run dev
```

- Frontend: http://localhost:3000
- Backend Swagger Docs: http://localhost:8000/docs

---

## Deploying Both on Vercel

1. **Backend Project on Vercel**
   - Import `shubhayyadav84/MediSync-360-` and set **Root Directory** to `backend`.
   - Add env vars: `DATABASE_URL`, `GEMINI_API_KEY`, `GEMINI_MODEL`.
   - Deploy and copy the backend URL (e.g. `https://medisync360-backend.vercel.app`).
2. **Frontend Project on Vercel**
   - Import `shubhayyadav84/MediSync-360-` and set **Root Directory** to `frontend`.
   - Add env vars: `NEXT_PUBLIC_API_URL` (your backend URL) + `NEXT_PUBLIC_FIREBASE_*` keys.
   - Deploy.

---

## Demo Notice
All hospital capacities, ambulance positions, and Mumbai monsoon flood zones are **simulated demonstration data** for Singularity 2.0 (Team Rock&Roll, Lokmanya Tilak College of Engineering). In a real emergency in Maharashtra, call **108**.
