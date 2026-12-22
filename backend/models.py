from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from database import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    firebase_uid = Column(String(128), unique=True, nullable=True, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    name = Column(String(150), nullable=False)
    role = Column(String(50), nullable=False, default="dispatcher")  # dispatcher, ambulance, hospital, admin
    hospital_id = Column(Integer, ForeignKey("hospitals.id"), nullable=True)
    ambulance_id = Column(Integer, ForeignKey("ambulances.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class Hospital(Base):
    __tablename__ = "hospitals"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    area = Column(String(100), nullable=False)
    address = Column(String(300), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    phone = Column(String(40), nullable=False)
    tier = Column(String(50), default="Tertiary Care")
    is_verified = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    resources = relationship("HospitalResource", back_populates="hospital", uselist=False, cascade="all, delete-orphan")
    specialists = relationship("Specialist", back_populates="hospital", uselist=False, cascade="all, delete-orphan")


class HospitalResource(Base):
    __tablename__ = "hospital_resources"

    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id", ondelete="CASCADE"), unique=True, nullable=False)
    total_icu_beds = Column(Integer, default=10)
    available_icu_beds = Column(Integer, default=2)
    emergency_beds = Column(Integer, default=20)
    available_emergency_beds = Column(Integer, default=5)
    ventilators_total = Column(Integer, default=8)
    ventilators_available = Column(Integer, default=3)
    cath_lab_ready = Column(Boolean, default=True)
    trauma_ot_ready = Column(Boolean, default=True)
    maternity_ready = Column(Boolean, default=True)
    ct_scan_ready = Column(Boolean, default=True)
    confirmation_status = Column(String(40), default="Confirmed")  # Confirmed, Pending, Unverified
    freshness_threshold_mins = Column(Integer, default=15)
    last_updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    hospital = relationship("Hospital", back_populates="resources")


class Specialist(Base):
    __tablename__ = "specialists"

    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id", ondelete="CASCADE"), unique=True, nullable=False)
    cardiologist = Column(Boolean, default=True)
    neurologist = Column(Boolean, default=True)
    neurosurgeon = Column(Boolean, default=False)
    trauma_surgeon = Column(Boolean, default=True)
    obstetrician = Column(Boolean, default=True)
    respiratory_specialist = Column(Boolean, default=True)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    hospital = relationship("Hospital", back_populates="specialists")


class Ambulance(Base):
    __tablename__ = "ambulances"

    id = Column(Integer, primary_key=True, index=True)
    vehicle_number = Column(String(50), unique=True, nullable=False)
    operator_name = Column(String(120), nullable=False)
    phone = Column(String(40), nullable=False)
    area = Column(String(100), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    status = Column(String(50), default="Available", index=True)
    current_emergency_id = Column(Integer, nullable=True)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class Emergency(Base):
    __tablename__ = "emergencies"

    id = Column(Integer, primary_key=True, index=True)
    emergency_code = Column(String(40), unique=True, nullable=False, index=True)
    patient_id = Column(String(40), nullable=False)
    patient_name = Column(String(120), nullable=True)
    age = Column(Integer, nullable=True)
    gender = Column(String(30), nullable=True)
    category = Column(String(80), nullable=False, index=True)
    severity = Column(String(40), nullable=False, default="Critical")
    symptoms = Column(Text, nullable=False)
    location_address = Column(String(255), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    assigned_ambulance_id = Column(Integer, ForeignKey("ambulances.id"), nullable=True)
    recommended_hospital_id = Column(Integer, ForeignKey("hospitals.id"), nullable=True)
    backup_hospital_id = Column(Integer, ForeignKey("hospitals.id"), nullable=True)
    status = Column(String(60), default="Created", index=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class HospitalRecommendation(Base):
    __tablename__ = "hospital_recommendations"

    id = Column(Integer, primary_key=True, index=True)
    emergency_id = Column(Integer, ForeignKey("emergencies.id", ondelete="CASCADE"), nullable=False, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id", ondelete="CASCADE"), nullable=False)
    distance_km = Column(Float, nullable=False)
    eta_minutes = Column(Integer, nullable=False)
    readiness_score = Column(Float, nullable=False)
    readiness_label = Column(String(50), nullable=False)
    confidence_label = Column(String(50), nullable=False)
    mandatory_met = Column(Boolean, default=True)
    missing_requirements = Column(Text, default="")
    explanation = Column(Text, nullable=False)
    rank_order = Column(Integer, default=1)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class HospitalAcceptanceRequest(Base):
    __tablename__ = "hospital_acceptance_requests"

    id = Column(Integer, primary_key=True, index=True)
    emergency_id = Column(Integer, ForeignKey("emergencies.id", ondelete="CASCADE"), nullable=False, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id", ondelete="CASCADE"), nullable=False, index=True)
    is_backup = Column(Boolean, default=False)
    status = Column(String(60), default="Pending", index=True)  # Pending, Accepted, Rejected - ICU Unavailable, etc.
    rejection_reason = Column(String(200), nullable=True)
    notes = Column(Text, nullable=True)
    requested_at = Column(DateTime(timezone=True), default=utcnow)
    responded_at = Column(DateTime(timezone=True), nullable=True)


class AmbulanceLocation(Base):
    __tablename__ = "ambulance_locations"

    id = Column(Integer, primary_key=True, index=True)
    ambulance_id = Column(Integer, ForeignKey("ambulances.id", ondelete="CASCADE"), nullable=False, index=True)
    emergency_id = Column(Integer, nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    recorded_at = Column(DateTime(timezone=True), default=utcnow)


class EmergencyPreAlert(Base):
    __tablename__ = "emergency_pre_alerts"

    id = Column(Integer, primary_key=True, index=True)
    emergency_id = Column(Integer, ForeignKey("emergencies.id", ondelete="CASCADE"), nullable=False, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id", ondelete="CASCADE"), nullable=False)
    ambulance_id = Column(Integer, nullable=True)
    eta_minutes = Column(Integer, default=12)
    ai_summary = Column(Text, nullable=False)
    required_resources = Column(Text, nullable=False)
    status = Column(String(40), default="Sent")
    sent_at = Column(DateTime(timezone=True), default=utcnow)


class RouteHistory(Base):
    __tablename__ = "route_history"

    id = Column(Integer, primary_key=True, index=True)
    emergency_id = Column(Integer, ForeignKey("emergencies.id", ondelete="CASCADE"), nullable=True, index=True)
    origin_lat = Column(Float, nullable=False)
    origin_lng = Column(Float, nullable=False)
    dest_lat = Column(Float, nullable=False)
    dest_lng = Column(Float, nullable=False)
    distance_km = Column(Float, nullable=False)
    eta_minutes = Column(Integer, nullable=False)
    avoided_flood_zones = Column(Text, default="")
    route_geojson = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    actor_role = Column(String(50), nullable=False)
    actor_name = Column(String(120), nullable=False)
    action = Column(String(120), nullable=False)
    entity_type = Column(String(60), nullable=False)
    entity_id = Column(String(60), nullable=True)
    details = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), default=utcnow)
