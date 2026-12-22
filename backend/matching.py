import math
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional


CATEGORY_REQUIREMENTS: Dict[str, Dict[str, Any]] = {
    "Cardiac Emergency": {
        "specialists": ["cardiologist"],
        "equipment": ["cath_lab_ready"],
        "needs_icu": True,
        "needs_ventilator": False,
        "label": "Cardiologist, ICU Bed, Cardiac Cath Lab",
    },
    "Stroke": {
        "specialists": ["neurologist"],
        "equipment": ["ct_scan_ready"],
        "needs_icu": True,
        "needs_ventilator": False,
        "label": "Neurologist, ICU Bed, CT/Diagnostic Imaging",
    },
    "Road Accident / Trauma": {
        "specialists": ["trauma_surgeon"],
        "equipment": ["trauma_ot_ready"],
        "needs_icu": True,
        "needs_ventilator": False,
        "label": "Trauma Team/Surgeon, Trauma OT, Emergency & ICU Bed",
    },
    "Respiratory Emergency": {
        "specialists": ["respiratory_specialist"],
        "equipment": [],
        "needs_icu": True,
        "needs_ventilator": True,
        "label": "Respiratory Specialist, ICU Bed, Ventilator",
    },
    "Obstetric Emergency": {
        "specialists": ["obstetrician"],
        "equipment": ["maternity_ready"],
        "needs_icu": False,
        "needs_ventilator": False,
        "label": "Obstetrician, Emergency Maternity Facility, Surgical Support",
    },
    "Other": {
        "specialists": [],
        "equipment": [],
        "needs_icu": False,
        "needs_ventilator": False,
        "label": "Emergency Bed, On-Duty Medical Officer",
    },
}


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return round(2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a)), 2)


def estimate_eta_minutes(distance_km: float, monsoon_penalty: bool = False) -> int:
    # Average Mumbai emergency corridor speed ~24 km/h (or ~18 km/h in monsoon zones)
    speed = 18.0 if monsoon_penalty else 25.0
    return max(4, int(round((distance_km / speed) * 60)))


def get_freshness_confidence(last_updated: Optional[datetime], threshold_mins: int = 15) -> Dict[str, Any]:
    if not last_updated:
        return {"label": "Unverified", "minutes_ago": 999, "score": 0.0}
    now = datetime.now(timezone.utc)
    if last_updated.tzinfo is None:
        last_updated = last_updated.replace(tzinfo=timezone.utc)
    mins = max(0, int((now - last_updated).total_seconds() // 60))
    if mins <= 5:
        return {"label": "Verified", "minutes_ago": mins, "score": 10.0}
    if mins <= threshold_mins:
        return {"label": "Recently Updated", "minutes_ago": mins, "score": 7.5}
    if mins <= 40:
        return {"label": "Stale Information", "minutes_ago": mins, "score": 3.5}
    return {"label": "Unverified", "minutes_ago": mins, "score": 0.0}


def score_hospital(
    hospital: Any,
    category: str,
    origin_lat: float,
    origin_lng: float,
    excluded_ids: Optional[List[int]] = None,
) -> Optional[Dict[str, Any]]:
    if excluded_ids and hospital.id in excluded_ids:
        return None

    res = hospital.resources
    spec = hospital.specialists
    req = CATEGORY_REQUIREMENTS.get(category, CATEGORY_REQUIREMENTS["Other"])

    dist_km = haversine_km(origin_lat, origin_lng, hospital.latitude, hospital.longitude)
    eta_mins = estimate_eta_minutes(dist_km)

    if not res or not spec:
        return {
            "hospital_id": hospital.id,
            "hospital_name": hospital.name,
            "area": hospital.area,
            "distance_km": dist_km,
            "eta_minutes": eta_mins,
            "readiness_score": 0.0,
            "readiness_label": "Unverified",
            "confidence_label": "Unverified",
            "minutes_ago": 999,
            "mandatory_met": False,
            "missing_requirements": ["Resource and specialist data missing"],
            "icu_available": 0,
            "emergency_beds_available": 0,
            "ventilators_available": 0,
            "specialist_available": False,
            "confirmation_status": "Unverified",
            "explanation": f"{hospital.name} lacks verified resource telemetry.",
        }

    missing: List[str] = []

    # Check mandatory specialist(s)
    spec_ok = True
    for s_field in req["specialists"]:
        if not getattr(spec, s_field, False):
            spec_ok = False
            missing.append(s_field.replace("_", " ").title())

    # Check mandatory ICU
    icu_ok = True
    if req["needs_icu"] and res.available_icu_beds <= 0:
        icu_ok = False
        missing.append("ICU Bed")

    # Check mandatory ventilator
    vent_ok = True
    if req["needs_ventilator"] and res.ventilators_available <= 0:
        vent_ok = False
        missing.append("Ventilator")

    # Check mandatory equipment
    equip_ok = True
    for eq_field in req["equipment"]:
        if not getattr(res, eq_field, False):
            equip_ok = False
            missing.append(eq_field.replace("_ready", "").replace("_", " ").title())

    # Check emergency bed
    ebed_ok = res.available_emergency_beds > 0
    if not ebed_ok:
        missing.append("Emergency Bed")

    mandatory_met = spec_ok and icu_ok and vent_ok and equip_ok and ebed_ok

    # Deterministic weighted scoring (100 total):
    # Specialist: 25%, ICU: 25%, Emergency Bed: 15%, Equipment: 15%, Confirmation: 10%, Freshness: 10%
    spec_score = 25.0 if spec_ok else 0.0
    icu_score = 25.0 if res.available_icu_beds >= 2 else (18.0 if res.available_icu_beds == 1 else 0.0)
    ebed_score = 15.0 if res.available_emergency_beds >= 3 else (10.0 if res.available_emergency_beds > 0 else 0.0)
    equip_score = 15.0 if (equip_ok and (not req["needs_ventilator"] or vent_ok)) else 0.0
    conf_score = 10.0 if res.confirmation_status == "Confirmed" else (5.0 if res.confirmation_status == "Pending" else 0.0)

    freshness = get_freshness_confidence(res.last_updated_at, res.freshness_threshold_mins)
    fresh_score = freshness["score"]

    total_score = round(spec_score + icu_score + ebed_score + equip_score + conf_score + fresh_score, 1)

    if freshness["label"] == "Unverified" and not mandatory_met:
        readiness_label = "Unverified"
    elif not mandatory_met:
        readiness_label = "Low Readiness"
    elif total_score >= 85:
        readiness_label = "High Readiness"
    elif total_score >= 65:
        readiness_label = "Moderate Readiness"
    else:
        readiness_label = "Low Readiness"

    if mandatory_met:
        explanation = (
            f"{hospital.name} is suitable because mandatory {req['label']} requirements are met "
            f"({res.available_icu_beds} ICU beds, {res.available_emergency_beds} ER beds, "
            f"{eta_mins} min ETA, data {freshness['label'].lower()})."
        )
    else:
        explanation = (
            f"{hospital.name} ({dist_km} km) is unsuitable for {category} due to missing: "
            f"{', '.join(missing)}."
        )

    return {
        "hospital_id": hospital.id,
        "hospital_name": hospital.name,
        "area": hospital.area,
        "latitude": hospital.latitude,
        "longitude": hospital.longitude,
        "phone": hospital.phone,
        "distance_km": dist_km,
        "eta_minutes": eta_mins,
        "readiness_score": total_score,
        "readiness_label": readiness_label,
        "confidence_label": freshness["label"],
        "minutes_ago": freshness["minutes_ago"],
        "mandatory_met": mandatory_met,
        "missing_requirements": missing,
        "icu_available": res.available_icu_beds,
        "emergency_beds_available": res.available_emergency_beds,
        "ventilators_available": res.ventilators_available,
        "specialist_available": spec_ok,
        "confirmation_status": res.confirmation_status,
        "explanation": explanation,
    }


def rank_hospitals(
    hospitals: List[Any],
    category: str,
    origin_lat: float,
    origin_lng: float,
    excluded_ids: Optional[List[int]] = None,
) -> List[Dict[str, Any]]:
    scored = []
    for h in hospitals:
        item = score_hospital(h, category, origin_lat, origin_lng, excluded_ids=excluded_ids)
        if item is not None:
            scored.append(item)

    # Sort: mandatory_met first, then highest readiness_score, then shortest ETA
    scored.sort(key=lambda x: (not x["mandatory_met"], -x["readiness_score"], x["eta_minutes"]))
    for idx, item in enumerate(scored, start=1):
        item["rank_order"] = idx
    return scored
