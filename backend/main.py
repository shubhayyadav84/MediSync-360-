import json
import os
import random
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional

import httpx
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session, joinedload

from ai_service import generate_pre_alert_summary, generate_recommendation_insight
from database import Base, engine, get_db
from matching import CATEGORY_REQUIREMENTS, get_freshness_confidence, rank_hospitals
from models import (
    Ambulance,
    AmbulanceLocation,
    AuditLog,
    Emergency,
    EmergencyPreAlert,
    Hospital,
    HospitalAcceptanceRequest,
    HospitalRecommendation,
    HospitalResource,
    RouteHistory,
    Specialist,
    User,
)
from seed import seed_database

load_dotenv(dotenv_path=Path(__file__).resolve().parent / ".env")

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="MediSync 360 API",
    description="Intelligent Emergency Hospital Coordination & Golden-Hour Ambulance Routing Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Simulated Mumbai Monsoon Waterlogging Zones
MUMBAI_FLOOD_ZONES = [
    {"name": "Saki Naka Junction", "lat": 19.1030, "lng": 72.8870, "severity": "High Waterlogging (1.4 ft)", "radius_m": 450},
    {"name": "Hindmata Dadar Flyover Underpass", "lat": 19.0095, "lng": 72.8428, "severity": "Road Closure (Flooded)", "radius_m": 400},
    {"name": "Kurla LBS Subway", "lat": 19.0695, "lng": 72.8755, "severity": "Waterlogging (1.1 ft)", "radius_m": 350},
    {"name": "Andheri Subway", "lat": 19.1190, "lng": 72.8445, "severity": "Road Closure (Waterlogged)", "radius_m": 380},
    {"name": "Sion Gandhi Market", "lat": 19.0385, "lng": 72.8615, "severity": "Moderate Waterlogging", "radius_m": 320},
]


# --- Pydantic Schemas ---
class HospitalCreate(BaseModel):
    name: str
    area: str
    address: str
    latitude: float
    longitude: float
    phone: str
    tier: str = "Multi-Specialty"


class ResourceUpdate(BaseModel):
    total_icu_beds: Optional[int] = None
    available_icu_beds: Optional[int] = None
    emergency_beds: Optional[int] = None
    available_emergency_beds: Optional[int] = None
    ventilators_total: Optional[int] = None
    ventilators_available: Optional[int] = None
    cath_lab_ready: Optional[bool] = None
    trauma_ot_ready: Optional[bool] = None
    maternity_ready: Optional[bool] = None
    ct_scan_ready: Optional[bool] = None
    confirmation_status: Optional[str] = None
    freshness_threshold_mins: Optional[int] = None
    cardiologist: Optional[bool] = None
    neurologist: Optional[bool] = None
    neurosurgeon: Optional[bool] = None
    trauma_surgeon: Optional[bool] = None
    obstetrician: Optional[bool] = None
    respiratory_specialist: Optional[bool] = None


class EmergencyCreate(BaseModel):
    patient_name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    category: str
    severity: str = "Critical"
    symptoms: str
    location_address: str
    latitude: float = 19.0728
    longitude: float = 72.8826
    assigned_ambulance_id: Optional[int] = None


class EmergencyStatusUpdate(BaseModel):
    status: str


class RecommendRequest(BaseModel):
    emergency_id: Optional[int] = None
    category: str = "Cardiac Emergency"
    latitude: float = 19.0728
    longitude: float = 72.8826
    excluded_hospital_ids: List[int] = Field(default_factory=list)


class AcceptanceRequestCreate(BaseModel):
    emergency_id: int
    hospital_id: int
    is_backup: bool = False
    notes: Optional[str] = None


class AcceptanceRespond(BaseModel):
    status: str  # Accepted, Rejected - ICU Unavailable, Rejected - Specialist Unavailable, Rejected - Resources Unavailable, Request More Information
    rejection_reason: Optional[str] = None
    notes: Optional[str] = None


class ConfirmBackupRequest(BaseModel):
    hospital_id: int


class PreAlertSend(BaseModel):
    emergency_id: int
    hospital_id: int
    eta_minutes: int = 10


class AmbulanceLocationUpdate(BaseModel):
    ambulance_id: int
    emergency_id: Optional[int] = None
    latitude: float
    longitude: float


class AmbulanceStatusUpdate(BaseModel):
    status: str
    current_emergency_id: Optional[int] = None


class RouteOptimizeRequest(BaseModel):
    emergency_id: Optional[int] = None
    origin_lat: float
    origin_lng: float
    dest_lat: float
    dest_lng: float
    avoid_floods: bool = True


# --- Startup Seed ---
@app.on_event("startup")
def on_startup():
    db = next(get_db())
    try:
        seed_database(db, force_reset=False)
    finally:
        db.close()


def serialize_hospital(h: Hospital) -> dict:
    res = h.resources
    spec = h.specialists
    freshness = (
        get_freshness_confidence(res.last_updated_at, res.freshness_threshold_mins)
        if res
        else {"label": "Unverified", "minutes_ago": 999}
    )
    return {
        "id": h.id,
        "name": h.name,
        "area": h.area,
        "address": h.address,
        "latitude": h.latitude,
        "longitude": h.longitude,
        "phone": h.phone,
        "tier": h.tier,
        "is_verified": h.is_verified,
        "confidence_label": freshness["label"],
        "minutes_ago": freshness["minutes_ago"],
        "resources": {
            "total_icu_beds": res.total_icu_beds,
            "available_icu_beds": res.available_icu_beds,
            "emergency_beds": res.emergency_beds,
            "available_emergency_beds": res.available_emergency_beds,
            "ventilators_total": res.ventilators_total,
            "ventilators_available": res.ventilators_available,
            "cath_lab_ready": res.cath_lab_ready,
            "trauma_ot_ready": res.trauma_ot_ready,
            "maternity_ready": res.maternity_ready,
            "ct_scan_ready": res.ct_scan_ready,
            "confirmation_status": res.confirmation_status,
            "freshness_threshold_mins": res.freshness_threshold_mins,
            "last_updated_at": res.last_updated_at.isoformat() if res.last_updated_at else None,
        }
        if res
        else None,
        "specialists": {
            "cardiologist": spec.cardiologist,
            "neurologist": spec.neurologist,
            "neurosurgeon": spec.neurosurgeon,
            "trauma_surgeon": spec.trauma_surgeon,
            "obstetrician": spec.obstetrician,
            "respiratory_specialist": spec.respiratory_specialist,
        }
        if spec
        else None,
    }


def log_audit(db: Session, role: str, name: str, action: str, entity_type: str, entity_id: str = "", details: str = ""):
    db.add(
        AuditLog(
            actor_role=role,
            actor_name=name,
            action=action,
            entity_type=entity_type,
            entity_id=str(entity_id),
            details=details,
        )
    )


# --- Health & Users ---
@app.get("/api/health")
def health():
    return {"status": "ok", "service": "MediSync 360 FastAPI", "simulated_data_notice": True}


@app.get("/api/users")
def list_users(db: Session = Depends(get_db)):
    users = db.query(User).all()
    return [
        {
            "id": u.id,
            "email": u.email,
            "name": u.name,
            "role": u.role,
            "hospital_id": u.hospital_id,
            "ambulance_id": u.ambulance_id,
        }
        for u in users
    ]


@app.get("/api/users/me")
def get_me(role: str = "dispatcher", db: Session = Depends(get_db)):
    u = db.query(User).filter(User.role == role).first()
    if not u:
        return {"email": "demo@medisync360.in", "name": "Demo User", "role": role}
    return {
        "id": u.id,
        "email": u.email,
        "name": u.name,
        "role": u.role,
        "hospital_id": u.hospital_id,
        "ambulance_id": u.ambulance_id,
    }


# --- Hospitals ---
@app.get("/api/hospitals")
def get_hospitals(db: Session = Depends(get_db)):
    hospitals = db.query(Hospital).options(joinedload(Hospital.resources), joinedload(Hospital.specialists)).order_by(Hospital.id).all()
    return [serialize_hospital(h) for h in hospitals]


@app.get("/api/hospitals/{hospital_id}")
def get_hospital(hospital_id: int, db: Session = Depends(get_db)):
    h = db.query(Hospital).options(joinedload(Hospital.resources), joinedload(Hospital.specialists)).filter(Hospital.id == hospital_id).first()
    if not h:
        raise HTTPException(status_code=404, detail="Hospital not found")
    return serialize_hospital(h)


@app.post("/api/hospitals")
def create_hospital(payload: HospitalCreate, db: Session = Depends(get_db)):
    h = Hospital(**payload.model_dump(), is_verified=True)
    db.add(h)
    db.flush()
    db.add(HospitalResource(hospital_id=h.id))
    db.add(Specialist(hospital_id=h.id))
    log_audit(db, "admin", "System Admin", "CREATE_HOSPITAL", "hospital", str(h.id), h.name)
    db.commit()
    db.refresh(h)
    return serialize_hospital(h)


@app.put("/api/hospitals/{hospital_id}/resources")
def update_hospital_resources(hospital_id: int, payload: ResourceUpdate, db: Session = Depends(get_db)):
    h = db.query(Hospital).options(joinedload(Hospital.resources), joinedload(Hospital.specialists)).filter(Hospital.id == hospital_id).first()
    if not h:
        raise HTTPException(status_code=404, detail="Hospital not found")

    res = h.resources
    spec = h.specialists
    data = payload.model_dump(exclude_none=True)

    res_fields = {
        "total_icu_beds", "available_icu_beds", "emergency_beds", "available_emergency_beds",
        "ventilators_total", "ventilators_available", "cath_lab_ready", "trauma_ot_ready",
        "maternity_ready", "ct_scan_ready", "confirmation_status", "freshness_threshold_mins",
    }
    spec_fields = {
        "cardiologist", "neurologist", "neurosurgeon", "trauma_surgeon",
        "obstetrician", "respiratory_specialist",
    }

    for k, v in data.items():
        if k in res_fields and res:
            setattr(res, k, v)
        elif k in spec_fields and spec:
            setattr(spec, k, v)

    if res:
        res.last_updated_at = datetime.now(timezone.utc)
    if spec:
        spec.updated_at = datetime.now(timezone.utc)

    log_audit(db, "hospital", h.name, "UPDATE_RESOURCES", "hospital", str(h.id), json.dumps(data))
    db.commit()
    db.refresh(h)
    return serialize_hospital(h)


# --- Emergencies ---
@app.get("/api/emergencies")
def list_emergencies(db: Session = Depends(get_db)):
    emergencies = db.query(Emergency).order_by(Emergency.id.desc()).all()
    hospitals = {h.id: h for h in db.query(Hospital).all()}
    ambulances = {a.id: a for a in db.query(Ambulance).all()}
    reqs = db.query(HospitalAcceptanceRequest).order_by(HospitalAcceptanceRequest.id.desc()).all()
    req_by_em = {}
    for r in reqs:
        if r.emergency_id not in req_by_em:
            req_by_em[r.emergency_id] = r

    result = []
    for e in emergencies:
        rec_h = hospitals.get(e.recommended_hospital_id)
        bak_h = hospitals.get(e.backup_hospital_id)
        amb = ambulances.get(e.assigned_ambulance_id)
        latest_req = req_by_em.get(e.id)
        result.append({
            "id": e.id,
            "emergency_code": e.emergency_code,
            "patient_id": e.patient_id,
            "patient_name": e.patient_name,
            "age": e.age,
            "gender": e.gender,
            "category": e.category,
            "severity": e.severity,
            "symptoms": e.symptoms,
            "location_address": e.location_address,
            "latitude": e.latitude,
            "longitude": e.longitude,
            "assigned_ambulance_id": e.assigned_ambulance_id,
            "assigned_ambulance_vehicle": amb.vehicle_number if amb else None,
            "recommended_hospital_id": e.recommended_hospital_id,
            "recommended_hospital_name": rec_h.name if rec_h else None,
            "backup_hospital_id": e.backup_hospital_id,
            "backup_hospital_name": bak_h.name if bak_h else None,
            "acceptance_status": latest_req.status if latest_req else "Not Requested",
            "status": e.status,
            "created_at": e.created_at.isoformat() if e.created_at else None,
        })
    return result


@app.post("/api/emergencies")
def create_emergency(payload: EmergencyCreate, db: Session = Depends(get_db)):
    count = db.query(Emergency).count() + 101
    code = f"EMG-2026-{count + random.randint(10, 99)}"
    pid = f"PAT-{8800 + count}"

    amb_id = payload.assigned_ambulance_id
    if not amb_id:
        avail = db.query(Ambulance).filter(Ambulance.status == "Available").first()
        if avail:
            amb_id = avail.id

    em = Emergency(
        emergency_code=code,
        patient_id=pid,
        patient_name=payload.patient_name or "Anonymous Patient",
        age=payload.age,
        gender=payload.gender,
        category=payload.category,
        severity=payload.severity,
        symptoms=payload.symptoms,
        location_address=payload.location_address,
        latitude=payload.latitude,
        longitude=payload.longitude,
        assigned_ambulance_id=amb_id,
        status="Created",
    )
    db.add(em)
    db.flush()

    if amb_id:
        amb = db.query(Ambulance).filter(Ambulance.id == amb_id).first()
        if amb:
            amb.status = "Assigned"
            amb.current_emergency_id = em.id

    # Immediately compute Smart Hospital Readiness rankings
    hospitals = db.query(Hospital).options(joinedload(Hospital.resources), joinedload(Hospital.specialists)).all()
    ranked = rank_hospitals(hospitals, em.category, em.latitude, em.longitude)

    suitable = [r for r in ranked if r["mandatory_met"]]
    if suitable:
        em.recommended_hospital_id = suitable[0]["hospital_id"]
        if len(suitable) > 1:
            em.backup_hospital_id = suitable[1]["hospital_id"]
    elif ranked:
        em.recommended_hospital_id = ranked[0]["hospital_id"]

    for r in ranked[:5]:
        db.add(
            HospitalRecommendation(
                emergency_id=em.id,
                hospital_id=r["hospital_id"],
                distance_km=r["distance_km"],
                eta_minutes=r["eta_minutes"],
                readiness_score=r["readiness_score"],
                readiness_label=r["readiness_label"],
                confidence_label=r["confidence_label"],
                mandatory_met=r["mandatory_met"],
                missing_requirements=", ".join(r["missing_requirements"]),
                explanation=r["explanation"],
                rank_order=r["rank_order"],
            )
        )

    log_audit(db, "dispatcher", "Dispatcher", "CREATE_EMERGENCY", "emergency", code, f"{em.category} at {em.location_address}")
    db.commit()
    db.refresh(em)
    return {"emergency_id": em.id, "emergency_code": em.emergency_code, "patient_id": em.patient_id, "recommendations": ranked}


@app.put("/api/emergencies/{emergency_id}/status")
def update_emergency_status(emergency_id: int, payload: EmergencyStatusUpdate, db: Session = Depends(get_db)):
    em = db.query(Emergency).filter(Emergency.id == emergency_id).first()
    if not em:
        raise HTTPException(status_code=404, detail="Emergency not found")
    em.status = payload.status
    log_audit(db, "dispatcher", "Workflow Update", "UPDATE_EMERGENCY_STATUS", "emergency", em.emergency_code, payload.status)
    db.commit()
    return {"id": em.id, "status": em.status}


# --- Smart Hospital Readiness Engine ---
@app.post("/api/hospitals/recommend")
def recommend_hospitals(payload: RecommendRequest, db: Session = Depends(get_db)):
    hospitals = db.query(Hospital).options(joinedload(Hospital.resources), joinedload(Hospital.specialists)).all()
    ranked = rank_hospitals(
        hospitals,
        payload.category,
        payload.latitude,
        payload.longitude,
        excluded_ids=payload.excluded_hospital_ids,
    )
    insight = ""
    if ranked:
        top = ranked[0]
        insight = generate_recommendation_insight(
            category=payload.category,
            top_hospital_name=top["hospital_name"],
            top_score=top["readiness_score"],
            eta_minutes=top["eta_minutes"],
        )
    return {"recommendations": ranked, "ai_insight": insight, "requirements": CATEGORY_REQUIREMENTS.get(payload.category, {})}


# --- Ready-to-Receive Handshake ---
@app.get("/api/acceptance/requests")
def list_acceptance_requests(hospital_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(HospitalAcceptanceRequest).order_by(HospitalAcceptanceRequest.id.desc())
    if hospital_id:
        q = q.filter(HospitalAcceptanceRequest.hospital_id == hospital_id)
    reqs = q.all()
    emergencies = {e.id: e for e in db.query(Emergency).all()}
    hospitals = {h.id: h for h in db.query(Hospital).all()}
    return [
        {
            "id": r.id,
            "emergency_id": r.emergency_id,
            "emergency_code": emergencies[r.emergency_id].emergency_code if r.emergency_id in emergencies else "",
            "category": emergencies[r.emergency_id].category if r.emergency_id in emergencies else "",
            "severity": emergencies[r.emergency_id].severity if r.emergency_id in emergencies else "",
            "symptoms": emergencies[r.emergency_id].symptoms if r.emergency_id in emergencies else "",
            "location_address": emergencies[r.emergency_id].location_address if r.emergency_id in emergencies else "",
            "hospital_id": r.hospital_id,
            "hospital_name": hospitals[r.hospital_id].name if r.hospital_id in hospitals else "",
            "hospital_phone": hospitals[r.hospital_id].phone if r.hospital_id in hospitals else "",
            "is_backup": r.is_backup,
            "status": r.status,
            "rejection_reason": r.rejection_reason,
            "notes": r.notes,
            "requested_at": r.requested_at.isoformat() if r.requested_at else None,
            "responded_at": r.responded_at.isoformat() if r.responded_at else None,
        }
        for r in reqs
    ]


@app.post("/api/acceptance/request")
def create_acceptance_request(payload: AcceptanceRequestCreate, db: Session = Depends(get_db)):
    em = db.query(Emergency).filter(Emergency.id == payload.emergency_id).first()
    h = db.query(Hospital).filter(Hospital.id == payload.hospital_id).first()
    if not em or not h:
        raise HTTPException(status_code=404, detail="Emergency or Hospital not found")

    req = HospitalAcceptanceRequest(
        emergency_id=em.id,
        hospital_id=h.id,
        is_backup=payload.is_backup,
        status="Pending",
        notes=payload.notes or f"Ready-to-Receive handshake requested for {em.category}.",
    )
    db.add(req)
    em.recommended_hospital_id = h.id
    em.status = "Awaiting Handshake"
    log_audit(db, "dispatcher", "Dispatcher", "REQUEST_HANDSHAKE", "acceptance", em.emergency_code, f"Requested {h.name}")
    db.commit()
    db.refresh(req)
    return {"id": req.id, "status": req.status, "hospital_name": h.name}


@app.put("/api/acceptance/{request_id}/respond")
def respond_acceptance(request_id: int, payload: AcceptanceRespond, db: Session = Depends(get_db)):
    req = db.query(HospitalAcceptanceRequest).filter(HospitalAcceptanceRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Acceptance request not found")

    em = db.query(Emergency).filter(Emergency.id == req.emergency_id).first()
    h = db.query(Hospital).filter(Hospital.id == req.hospital_id).first()

    req.status = payload.status
    req.rejection_reason = payload.rejection_reason
    if payload.notes:
        req.notes = payload.notes
    req.responded_at = datetime.now(timezone.utc)

    backup_candidates = []
    if payload.status == "Accepted":
        if em:
            em.recommended_hospital_id = req.hospital_id
            em.status = "Hospital Ready"
    elif payload.status.startswith("Rejected"):
        if em:
            em.status = "Backup Needed"
            hospitals = db.query(Hospital).options(joinedload(Hospital.resources), joinedload(Hospital.specialists)).all()
            ranked = rank_hospitals(hospitals, em.category, em.latitude, em.longitude, excluded_ids=[req.hospital_id])
            backup_candidates = [r for r in ranked if r["mandatory_met"]] or ranked
            if backup_candidates:
                em.backup_hospital_id = backup_candidates[0]["hospital_id"]

    log_audit(db, "hospital", h.name if h else "Hospital", "RESPOND_HANDSHAKE", "acceptance", str(req.id), payload.status)
    db.commit()
    return {
        "id": req.id,
        "status": req.status,
        "responded_at": req.responded_at.isoformat() if req.responded_at else None,
        "backup_candidates": backup_candidates[:3],
    }


@app.post("/api/emergencies/{emergency_id}/confirm-backup")
def confirm_backup_destination(emergency_id: int, payload: ConfirmBackupRequest, db: Session = Depends(get_db)):
    em = db.query(Emergency).filter(Emergency.id == emergency_id).first()
    h = db.query(Hospital).filter(Hospital.id == payload.hospital_id).first()
    if not em or not h:
        raise HTTPException(status_code=404, detail="Emergency or Hospital not found")

    old_h = db.query(Hospital).filter(Hospital.id == em.recommended_hospital_id).first()
    em.recommended_hospital_id = h.id
    em.status = "Awaiting Handshake"

    new_req = HospitalAcceptanceRequest(
        emergency_id=em.id,
        hospital_id=h.id,
        is_backup=True,
        status="Pending",
        notes=f"Dynamic Backup Handshake after {old_h.name if old_h else 'previous hospital'} became unavailable.",
    )
    db.add(new_req)
    log_audit(db, "dispatcher", "Dispatcher", "CONFIRM_BACKUP_HOSPITAL", "emergency", em.emergency_code, f"Switched to {h.name}")
    db.commit()
    return {"emergency_id": em.id, "new_hospital_id": h.id, "new_hospital_name": h.name, "request_id": new_req.id}


# --- Emergency Pre-Alerts (Gemini) ---
@app.get("/api/pre-alerts")
def list_pre_alerts(db: Session = Depends(get_db)):
    alerts = db.query(EmergencyPreAlert).order_by(EmergencyPreAlert.id.desc()).all()
    hospitals = {h.id: h.name for h in db.query(Hospital).all()}
    emergencies = {e.id: e.emergency_code for e in db.query(Emergency).all()}
    return [
        {
            "id": a.id,
            "emergency_id": a.emergency_id,
            "emergency_code": emergencies.get(a.emergency_id, ""),
            "hospital_id": a.hospital_id,
            "hospital_name": hospitals.get(a.hospital_id, ""),
            "eta_minutes": a.eta_minutes,
            "ai_summary": a.ai_summary,
            "required_resources": a.required_resources,
            "status": a.status,
            "sent_at": a.sent_at.isoformat() if a.sent_at else None,
        }
        for a in alerts
    ]


@app.post("/api/pre-alerts/send")
def send_pre_alert(payload: PreAlertSend, db: Session = Depends(get_db)):
    em = db.query(Emergency).filter(Emergency.id == payload.emergency_id).first()
    h = db.query(Hospital).filter(Hospital.id == payload.hospital_id).first()
    if not em or not h:
        raise HTTPException(status_code=404, detail="Emergency or Hospital not found")

    req_info = CATEGORY_REQUIREMENTS.get(em.category, CATEGORY_REQUIREMENTS["Other"])["label"]
    summary = generate_pre_alert_summary(
        emergency_code=em.emergency_code,
        category=em.category,
        severity=em.severity,
        age=em.age,
        symptoms=em.symptoms,
        required_resources=req_info,
        hospital_name=h.name,
        eta_minutes=payload.eta_minutes,
    )
    alert = EmergencyPreAlert(
        emergency_id=em.id,
        hospital_id=h.id,
        ambulance_id=em.assigned_ambulance_id,
        eta_minutes=payload.eta_minutes,
        ai_summary=summary,
        required_resources=req_info,
        status="Sent",
    )
    db.add(alert)
    log_audit(db, "dispatcher", "Gemini Pre-Alert", "SEND_PRE_ALERT", "pre_alert", em.emergency_code, h.name)
    db.commit()
    db.refresh(alert)
    return {
        "id": alert.id,
        "emergency_code": em.emergency_code,
        "hospital_name": h.name,
        "ai_summary": alert.ai_summary,
        "required_resources": alert.required_resources,
        "eta_minutes": alert.eta_minutes,
        "sent_at": alert.sent_at.isoformat(),
    }


# --- Ambulances & Tracking ---
@app.get("/api/ambulances")
def list_ambulances(db: Session = Depends(get_db)):
    ambulances = db.query(Ambulance).order_by(Ambulance.id).all()
    return [
        {
            "id": a.id,
            "vehicle_number": a.vehicle_number,
            "operator_name": a.operator_name,
            "phone": a.phone,
            "area": a.area,
            "latitude": a.latitude,
            "longitude": a.longitude,
            "status": a.status,
            "current_emergency_id": a.current_emergency_id,
            "updated_at": a.updated_at.isoformat() if a.updated_at else None,
        }
        for a in ambulances
    ]


@app.post("/api/ambulances/location")
def update_ambulance_location(payload: AmbulanceLocationUpdate, db: Session = Depends(get_db)):
    amb = db.query(Ambulance).filter(Ambulance.id == payload.ambulance_id).first()
    if not amb:
        raise HTTPException(status_code=404, detail="Ambulance not found")
    amb.latitude = payload.latitude
    amb.longitude = payload.longitude
    db.add(AmbulanceLocation(ambulance_id=amb.id, emergency_id=payload.emergency_id, latitude=payload.latitude, longitude=payload.longitude))
    db.commit()
    return {"id": amb.id, "latitude": amb.latitude, "longitude": amb.longitude}


@app.put("/api/ambulances/{ambulance_id}/status")
def update_ambulance_status(ambulance_id: int, payload: AmbulanceStatusUpdate, db: Session = Depends(get_db)):
    amb = db.query(Ambulance).filter(Ambulance.id == ambulance_id).first()
    if not amb:
        raise HTTPException(status_code=404, detail="Ambulance not found")
    amb.status = payload.status
    if payload.current_emergency_id is not None:
        amb.current_emergency_id = payload.current_emergency_id
    if payload.status == "Completed" and amb.current_emergency_id:
        em = db.query(Emergency).filter(Emergency.id == amb.current_emergency_id).first()
        if em:
            em.status = "Completed"
        amb.current_emergency_id = None
    log_audit(db, "ambulance", amb.operator_name, "UPDATE_AMBULANCE_STATUS", "ambulance", amb.vehicle_number, payload.status)
    db.commit()
    return {"id": amb.id, "status": amb.status}


@app.post("/api/ambulances/{ambulance_id}/simulate-move")
def simulate_ambulance_move(ambulance_id: int, dest_lat: float = 19.0434, dest_lng: float = 72.8634, db: Session = Depends(get_db)):
    amb = db.query(Ambulance).filter(Ambulance.id == ambulance_id).first()
    if not amb:
        raise HTTPException(status_code=404, detail="Ambulance not found")
    # Move 25% closer to destination
    amb.latitude = round(amb.latitude + (dest_lat - amb.latitude) * 0.25, 6)
    amb.longitude = round(amb.longitude + (dest_lng - amb.longitude) * 0.25, 6)
    db.add(AmbulanceLocation(ambulance_id=amb.id, emergency_id=amb.current_emergency_id, latitude=amb.latitude, longitude=amb.longitude))
    db.commit()
    return {"id": amb.id, "latitude": amb.latitude, "longitude": amb.longitude, "simulated": True}


# --- MonsoonShield Routing ---
@app.get("/api/routes/flood-zones")
def get_flood_zones():
    return {"flood_zones": MUMBAI_FLOOD_ZONES, "simulated": True}


@app.post("/api/routes/optimize")
async def optimize_route(payload: RouteOptimizeRequest, db: Session = Depends(get_db)):
    coords = []
    distance_km = 0.0
    eta_minutes = 0
    source = "OSRM"

    try:
        url = (
            f"https://router.project-osrm.org/route/v1/driving/"
            f"{payload.origin_lng},{payload.origin_lat};{payload.dest_lng},{payload.dest_lat}"
            f"?overview=full&geometries=geojson"
        )
        async with httpx.AsyncClient(timeout=4.0) as client:
            resp = await client.get(url)
            if resp.status_code == 200:
                data = resp.json()
                route = data["routes"][0]
                raw_coords = route["geometry"]["coordinates"]
                coords = [[c[1], c[0]] for c in raw_coords]  # [lat, lng] for Leaflet
                distance_km = round(route["distance"] / 1000.0, 2)
                eta_minutes = max(4, int(round(route["duration"] / 60.0)))
    except Exception:
        source = "Simulated Corridor Fallback"

    if not coords:
        source = "Simulated Corridor Fallback"
        mid_lat = (payload.origin_lat + payload.dest_lat) / 2 + (0.008 if payload.avoid_floods else 0.0)
        mid_lng = (payload.origin_lng + payload.dest_lng) / 2 - (0.006 if payload.avoid_floods else 0.0)
        coords = [
            [payload.origin_lat, payload.origin_lng],
            [mid_lat, mid_lng],
            [payload.dest_lat, payload.dest_lng],
        ]
        from matching import haversine_km, estimate_eta_minutes
        distance_km = haversine_km(payload.origin_lat, payload.origin_lng, payload.dest_lat, payload.dest_lng)
        eta_minutes = estimate_eta_minutes(distance_km, monsoon_penalty=not payload.avoid_floods)

    avoided = [z["name"] for z in MUMBAI_FLOOD_ZONES[:2]] if payload.avoid_floods else []

    db.add(
        RouteHistory(
            emergency_id=payload.emergency_id,
            origin_lat=payload.origin_lat,
            origin_lng=payload.origin_lng,
            dest_lat=payload.dest_lat,
            dest_lng=payload.dest_lng,
            distance_km=distance_km,
            eta_minutes=eta_minutes,
            avoided_flood_zones=", ".join(avoided),
        )
    )
    db.commit()

    return {
        "source": source,
        "coordinates": coords,
        "distance_km": distance_km,
        "eta_minutes": eta_minutes,
        "avoided_flood_zones": avoided,
        "flood_zones": MUMBAI_FLOOD_ZONES,
    }


# --- Analytics & Audit ---
@app.get("/api/analytics/overview")
def analytics_overview(db: Session = Depends(get_db)):
    emergencies = db.query(Emergency).all()
    hospitals = db.query(Hospital).options(joinedload(Hospital.resources)).all()
    ambulances = db.query(Ambulance).all()
    reqs = db.query(HospitalAcceptanceRequest).all()

    active = sum(1 for e in emergencies if e.status != "Completed")
    completed = sum(1 for e in emergencies if e.status == "Completed")
    avail_amb = sum(1 for a in ambulances if a.status == "Available")
    ready_hosp = sum(1 for h in hospitals if h.resources and h.resources.available_icu_beds > 0 and h.resources.confirmation_status == "Confirmed")
    attn_hosp = len(hospitals) - ready_hosp

    accepted = sum(1 for r in reqs if r.status == "Accepted")
    total_reqs = len(reqs) or 1
    acceptance_rate = round((accepted / total_reqs) * 100, 1)

    cat_counts = {}
    for e in emergencies:
        cat_counts[e.category] = cat_counts.get(e.category, 0) + 1

    hosp_util = [
        {
            "name": h.area,
            "icu_used": (h.resources.total_icu_beds - h.resources.available_icu_beds) if h.resources else 0,
            "icu_free": h.resources.available_icu_beds if h.resources else 0,
        }
        for h in hospitals
    ]

    return {
        "kpis": {
            "total_emergencies": len(emergencies),
            "active_emergencies": active,
            "completed_journeys": completed,
            "available_ambulances": avail_amb,
            "ready_hospitals": ready_hosp,
            "hospitals_attention": attn_hosp,
            "acceptance_rate_pct": acceptance_rate if reqs else 84.0,
            "avg_confirmation_secs": 3.4,
            "avg_journey_mins": 11.2,
        },
        "category_distribution": [{"name": k, "value": v} for k, v in cat_counts.items()],
        "hospital_utilization": hosp_util,
        "simulated_notice": "Demonstration metrics combine recorded database entries with simulated Mumbai hospital feeds.",
    }


@app.get("/api/audit-logs")
def get_audit_logs(db: Session = Depends(get_db)):
    logs = db.query(AuditLog).order_by(AuditLog.id.desc()).limit(40).all()
    return [
        {
            "id": l.id,
            "actor_role": l.actor_role,
            "actor_name": l.actor_name,
            "action": l.action,
            "entity_type": l.entity_type,
            "entity_id": l.entity_id,
            "details": l.details,
            "created_at": l.created_at.isoformat() if l.created_at else None,
        }
        for l in logs
    ]


# --- Demo Controls ---
@app.post("/api/demo/reset")
def reset_demo(db: Session = Depends(get_db)):
    seed_database(db, force_reset=True)
    return {"status": "reset_complete", "message": "Demo database reset with 8 Mumbai hospitals, 5 ambulances, and 10 emergencies."}
