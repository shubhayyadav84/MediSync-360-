from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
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


def utcnow_minus(minutes: int = 0) -> datetime:
    return datetime.now(timezone.utc) - timedelta(minutes=minutes)


MUMBAI_HOSPITALS = [
    {
        "name": "Kurla Care & Trauma Centre (Hospital A)",
        "area": "Kurla",
        "address": "LBS Marg, Kurla West, Mumbai 400070",
        "latitude": 19.0760,
        "longitude": 72.8777,
        "phone": "+91-22-2504-1100",
        "tier": "Secondary Care",
        "resources": {
            "total_icu_beds": 8,
            "available_icu_beds": 0,  # ICU Unavailable for Kurla Cardiac Demo
            "emergency_beds": 18,
            "available_emergency_beds": 4,
            "ventilators_total": 6,
            "ventilators_available": 1,
            "cath_lab_ready": False,
            "trauma_ot_ready": True,
            "maternity_ready": True,
            "ct_scan_ready": True,
            "confirmation_status": "Confirmed",
            "minutes_ago": 3,
        },
        "specialists": {
            "cardiologist": True,
            "neurologist": False,
            "neurosurgeon": False,
            "trauma_surgeon": True,
            "obstetrician": True,
            "respiratory_specialist": True,
        },
    },
    {
        "name": "Sion Apex Heart & Critical Care (Hospital B)",
        "area": "Sion",
        "address": "Dr. Babasaheb Ambedkar Rd, Sion, Mumbai 400022",
        "latitude": 19.0434,
        "longitude": 72.8634,
        "phone": "+91-22-2407-6381",
        "tier": "Tertiary Cardiac & Trauma",
        "resources": {
            "total_icu_beds": 24,
            "available_icu_beds": 5,  # ICU Available
            "emergency_beds": 32,
            "available_emergency_beds": 9,
            "ventilators_total": 14,
            "ventilators_available": 6,
            "cath_lab_ready": True,
            "trauma_ot_ready": True,
            "maternity_ready": True,
            "ct_scan_ready": True,
            "confirmation_status": "Confirmed",
            "minutes_ago": 2,
        },
        "specialists": {
            "cardiologist": True,  # Cardiologist Available
            "neurologist": True,
            "neurosurgeon": True,
            "trauma_surgeon": True,
            "obstetrician": True,
            "respiratory_specialist": True,
        },
    },
    {
        "name": "Ghatkopar Metro General Hospital (Hospital C)",
        "area": "Ghatkopar",
        "address": "MG Road, Ghatkopar East, Mumbai 400077",
        "latitude": 19.0860,
        "longitude": 72.9090,
        "phone": "+91-22-2102-8899",
        "tier": "Multi-Specialty",
        "resources": {
            "total_icu_beds": 14,
            "available_icu_beds": 3,  # ICU Available
            "emergency_beds": 22,
            "available_emergency_beds": 6,
            "ventilators_total": 8,
            "ventilators_available": 4,
            "cath_lab_ready": False,
            "trauma_ot_ready": True,
            "maternity_ready": True,
            "ct_scan_ready": True,
            "confirmation_status": "Confirmed",
            "minutes_ago": 8,
        },
        "specialists": {
            "cardiologist": False,  # Cardiologist Unavailable
            "neurologist": True,
            "neurosurgeon": False,
            "trauma_surgeon": True,
            "obstetrician": True,
            "respiratory_specialist": True,
        },
    },
    {
        "name": "Bandra Lilavati Lifeline Institute",
        "area": "Bandra",
        "address": "A-791, Bandra Reclamation, Mumbai 400050",
        "latitude": 19.0510,
        "longitude": 72.8286,
        "phone": "+91-22-2675-1000",
        "tier": "Tertiary Super-Specialty",
        "resources": {
            "total_icu_beds": 30,
            "available_icu_beds": 4,
            "emergency_beds": 28,
            "available_emergency_beds": 7,
            "ventilators_total": 16,
            "ventilators_available": 5,
            "cath_lab_ready": True,
            "trauma_ot_ready": True,
            "maternity_ready": True,
            "ct_scan_ready": True,
            "confirmation_status": "Confirmed",
            "minutes_ago": 4,
        },
        "specialists": {
            "cardiologist": True,
            "neurologist": True,
            "neurosurgeon": True,
            "trauma_surgeon": True,
            "obstetrician": True,
            "respiratory_specialist": True,
        },
    },
    {
        "name": "Andheri Kokilaben Emergency Hub",
        "area": "Andheri",
        "address": "Rao Saheb Achutrao Patwardhan Marg, Andheri West, Mumbai 400053",
        "latitude": 19.1310,
        "longitude": 72.8250,
        "phone": "+91-22-4269-6969",
        "tier": "Tertiary Super-Specialty",
        "resources": {
            "total_icu_beds": 28,
            "available_icu_beds": 6,
            "emergency_beds": 30,
            "available_emergency_beds": 8,
            "ventilators_total": 18,
            "ventilators_available": 7,
            "cath_lab_ready": True,
            "trauma_ot_ready": True,
            "maternity_ready": True,
            "ct_scan_ready": True,
            "confirmation_status": "Confirmed",
            "minutes_ago": 5,
        },
        "specialists": {
            "cardiologist": True,
            "neurologist": True,
            "neurosurgeon": True,
            "trauma_surgeon": True,
            "obstetrician": True,
            "respiratory_specialist": True,
        },
    },
    {
        "name": "Dadar Siddhivinayak Critical Care",
        "area": "Dadar",
        "address": "Veer Savarkar Marg, Dadar West, Mumbai 400028",
        "latitude": 19.0178,
        "longitude": 72.8336,
        "phone": "+91-22-2430-4455",
        "tier": "Multi-Specialty",
        "resources": {
            "total_icu_beds": 12,
            "available_icu_beds": 2,
            "emergency_beds": 16,
            "available_emergency_beds": 3,
            "ventilators_total": 6,
            "ventilators_available": 2,
            "cath_lab_ready": True,
            "trauma_ot_ready": False,
            "maternity_ready": True,
            "ct_scan_ready": True,
            "confirmation_status": "Pending",
            "minutes_ago": 22,  # Stale Information
        },
        "specialists": {
            "cardiologist": True,
            "neurologist": False,
            "neurosurgeon": False,
            "trauma_surgeon": False,
            "obstetrician": True,
            "respiratory_specialist": True,
        },
    },
    {
        "name": "Thane Jupiter Trauma & Heart Centre",
        "area": "Thane",
        "address": "Eastern Express Hwy, Thane West 400601",
        "latitude": 19.2084,
        "longitude": 72.9722,
        "phone": "+91-22-2172-5555",
        "tier": "Tertiary Care",
        "resources": {
            "total_icu_beds": 20,
            "available_icu_beds": 4,
            "emergency_beds": 25,
            "available_emergency_beds": 6,
            "ventilators_total": 12,
            "ventilators_available": 5,
            "cath_lab_ready": True,
            "trauma_ot_ready": True,
            "maternity_ready": True,
            "ct_scan_ready": True,
            "confirmation_status": "Confirmed",
            "minutes_ago": 6,
        },
        "specialists": {
            "cardiologist": True,
            "neurologist": True,
            "neurosurgeon": True,
            "trauma_surgeon": True,
            "obstetrician": True,
            "respiratory_specialist": True,
        },
    },
    {
        "name": "Vashi Navi Mumbai Medical Centre",
        "area": "Vashi",
        "address": "Sector 10A, Vashi, Navi Mumbai 400703",
        "latitude": 19.0771,
        "longitude": 72.9986,
        "phone": "+91-22-2789-3300",
        "tier": "Multi-Specialty",
        "resources": {
            "total_icu_beds": 16,
            "available_icu_beds": 3,
            "emergency_beds": 20,
            "available_emergency_beds": 5,
            "ventilators_total": 10,
            "ventilators_available": 3,
            "cath_lab_ready": False,
            "trauma_ot_ready": True,
            "maternity_ready": True,
            "ct_scan_ready": True,
            "confirmation_status": "Unverified",
            "minutes_ago": 48,  # Unverified (>40 mins)
        },
        "specialists": {
            "cardiologist": False,
            "neurologist": True,
            "neurosurgeon": False,
            "trauma_surgeon": True,
            "obstetrician": True,
            "respiratory_specialist": True,
        },
    },
]

MUMBAI_AMBULANCES = [
    {"vehicle_number": "MH-02-AMB-101", "operator_name": "Rajesh Sawant", "phone": "+91-98201-11001", "area": "Kurla", "latitude": 19.0728, "longitude": 72.8826, "status": "Available"},
    {"vehicle_number": "MH-02-AMB-102", "operator_name": "Vikram Patil", "phone": "+91-98201-11002", "area": "Andheri", "latitude": 19.1197, "longitude": 72.8464, "status": "En Route to Hospital"},
    {"vehicle_number": "MH-02-AMB-103", "operator_name": "Sandeep More", "phone": "+91-98201-11003", "area": "Dadar", "latitude": 19.0176, "longitude": 72.8562, "status": "Available"},
    {"vehicle_number": "MH-02-AMB-104", "operator_name": "Amol Deshmukh", "phone": "+91-98201-11004", "area": "Thane", "latitude": 19.2183, "longitude": 72.9781, "status": "En Route to Patient"},
    {"vehicle_number": "MH-02-AMB-105", "operator_name": "Nitin Jadhav", "phone": "+91-98201-11005", "area": "Vashi", "latitude": 19.0745, "longitude": 72.9978, "status": "Available"},
]

SAMPLE_EMERGENCIES = [
    ("EMG-2026-101", "PAT-8801", "Ramesh Kulkarni", 58, "Male", "Cardiac Emergency", "Critical", "Acute chest pain, diaphoresis, radiating left arm pain", "Kurla West Station Rd, Mumbai", 19.0728, 72.8826, "Awaiting Handshake"),
    ("EMG-2026-102", "PAT-8802", "Sunita Sharma", 64, "Female", "Stroke", "Critical", "Sudden facial droop and slurred speech", "Andheri East Chakala, Mumbai", 19.1136, 72.8697, "En Route to Hospital"),
    ("EMG-2026-103", "PAT-8803", "Arjun Nair", 29, "Male", "Road Accident / Trauma", "Critical", "Two-wheeler collision, suspected femur fracture", "Sion Circle Junction, Mumbai", 19.0430, 72.8620, "Hospital Ready"),
    ("EMG-2026-104", "PAT-8804", "Meena Verma", 31, "Female", "Obstetric Emergency", "High", "Acute obstetric hemorrhage, 36 weeks gestation", "Bandra Kurla Complex, Mumbai", 19.0653, 72.8682, "Completed"),
    ("EMG-2026-105", "PAT-8805", "Iqbal Shaikh", 71, "Male", "Respiratory Emergency", "Critical", "Severe dyspnea, SpO2 84% on room air", "Dadar TT Circle, Mumbai", 19.0176, 72.8562, "En Route to Patient"),
    ("EMG-2026-106", "PAT-8806", "Priya Joshi", 45, "Female", "Cardiac Emergency", "High", "Palpitations and syncope episode", "Ghatkopar West LBS Marg, Mumbai", 19.0865, 72.9080, "Completed"),
    ("EMG-2026-107", "PAT-8807", "Karan Malhotra", 37, "Male", "Road Accident / Trauma", "High", "Workplace fall, suspected rib trauma", "Thane Teen Hath Naka, Thane", 19.1943, 72.9631, "Completed"),
    ("EMG-2026-108", "PAT-8808", "Anita Desai", 52, "Female", "Respiratory Emergency", "Moderate", "Acute asthma exacerbation", "Vashi Sector 17, Navi Mumbai", 19.0750, 72.9990, "Completed"),
    ("EMG-2026-109", "PAT-8809", "Suresh Iyer", 67, "Male", "Stroke", "Critical", "Left-sided weakness onset 25 mins ago", "Bandra West Hill Rd, Mumbai", 19.0544, 72.8302, "Completed"),
    ("EMG-2026-110", "PAT-8810", "Kavita Pawar", 26, "Female", "Other", "Moderate", "Severe allergic reaction with hives", "Navi Mumbai Nerul, Mumbai", 19.0330, 73.0297, "Completed"),
]


def seed_database(db: Session, force_reset: bool = False) -> None:
    if force_reset:
        db.query(AuditLog).delete()
        db.query(RouteHistory).delete()
        db.query(EmergencyPreAlert).delete()
        db.query(AmbulanceLocation).delete()
        db.query(HospitalAcceptanceRequest).delete()
        db.query(HospitalRecommendation).delete()
        db.query(Emergency).delete()
        db.query(User).delete()
        db.query(Ambulance).delete()
        db.query(Specialist).delete()
        db.query(HospitalResource).delete()
        db.query(Hospital).delete()
        db.commit()

    if db.query(Hospital).count() > 0:
        return

    hospital_objs = []
    for h_data in MUMBAI_HOSPITALS:
        h = Hospital(
            name=h_data["name"],
            area=h_data["area"],
            address=h_data["address"],
            latitude=h_data["latitude"],
            longitude=h_data["longitude"],
            phone=h_data["phone"],
            tier=h_data["tier"],
            is_verified=True,
        )
        db.add(h)
        db.flush()

        r_data = h_data["resources"]
        res = HospitalResource(
            hospital_id=h.id,
            total_icu_beds=r_data["total_icu_beds"],
            available_icu_beds=r_data["available_icu_beds"],
            emergency_beds=r_data["emergency_beds"],
            available_emergency_beds=r_data["available_emergency_beds"],
            ventilators_total=r_data["ventilators_total"],
            ventilators_available=r_data["ventilators_available"],
            cath_lab_ready=r_data["cath_lab_ready"],
            trauma_ot_ready=r_data["trauma_ot_ready"],
            maternity_ready=r_data["maternity_ready"],
            ct_scan_ready=r_data["ct_scan_ready"],
            confirmation_status=r_data["confirmation_status"],
            last_updated_at=utcnow_minus(r_data["minutes_ago"]),
        )
        db.add(res)

        s_data = h_data["specialists"]
        spec = Specialist(
            hospital_id=h.id,
            cardiologist=s_data["cardiologist"],
            neurologist=s_data["neurologist"],
            neurosurgeon=s_data["neurosurgeon"],
            trauma_surgeon=s_data["trauma_surgeon"],
            obstetrician=s_data["obstetrician"],
            respiratory_specialist=s_data["respiratory_specialist"],
        )
        db.add(spec)
        hospital_objs.append(h)

    amb_objs = []
    for a_data in MUMBAI_AMBULANCES:
        amb = Ambulance(**a_data)
        db.add(amb)
        amb_objs.append(amb)

    db.flush()

    # Demo Users
    demo_users = [
        User(email="dispatcher@medisync360.in", name="Ananya Rao (Dispatcher)", role="dispatcher"),
        User(email="ambulance@medisync360.in", name="Rajesh Sawant (MH-02-AMB-101)", role="ambulance", ambulance_id=amb_objs[0].id),
        User(email="hospital@medisync360.in", name="Dr. Mehta (Sion Apex Desk)", role="hospital", hospital_id=hospital_objs[1].id),
        User(email="admin@medisync360.in", name="System Admin (MediSync 360)", role="admin"),
    ]
    db.add_all(demo_users)

    # Sample Emergencies
    for idx, row in enumerate(SAMPLE_EMERGENCIES):
        code, pid, pname, age, gender, cat, sev, symp, addr, lat, lng, status = row
        amb_id = amb_objs[idx % len(amb_objs)].id
        # For EMG-2026-101 (Kurla Cardiac), recommend Hospital B (index 1), backup Hospital D (index 3)
        rec_hosp_id = hospital_objs[1].id if idx == 0 else hospital_objs[(idx + 1) % len(hospital_objs)].id
        bak_hosp_id = hospital_objs[3].id
        em = Emergency(
            emergency_code=code,
            patient_id=pid,
            patient_name=pname,
            age=age,
            gender=gender,
            category=cat,
            severity=sev,
            symptoms=symp,
            location_address=addr,
            latitude=lat,
            longitude=lng,
            assigned_ambulance_id=amb_id,
            recommended_hospital_id=rec_hosp_id,
            backup_hospital_id=bak_hosp_id,
            status=status,
        )
        db.add(em)
        db.flush()

        if idx == 0:
            # Create pending acceptance request for Hospital B
            req = HospitalAcceptanceRequest(
                emergency_id=em.id,
                hospital_id=hospital_objs[1].id,
                is_backup=False,
                status="Pending",
                notes="Kurla Cardiac Emergency Demo: awaiting Hospital B Ready-to-Receive confirmation.",
            )
            db.add(req)

    db.add(
        AuditLog(
            actor_role="system",
            actor_name="MediSync 360 Seeder",
            action="DEMO_DATA_SEEDED",
            entity_type="system",
            details="Seeded 8 Mumbai hospitals, 5 ambulances, and 10 simulated emergencies.",
        )
    )
    db.commit()
