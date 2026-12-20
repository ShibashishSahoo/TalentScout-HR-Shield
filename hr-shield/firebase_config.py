"""
Firebase Auth & Firestore Adapter for HR Shield.
Automatically activates when FIREBASE_CREDENTIALS_PATH points to a valid service account JSON.
Otherwise runs cleanly in local in-memory/JSON audit store mode so demos never break.
"""

import json
import os
from datetime import datetime, timezone

FIREBASE_ENABLED = False
_firestore_db = None
_firebase_auth = None

try:
    import firebase_admin
    from firebase_admin import auth as fb_auth, credentials, firestore

    cred_path = os.environ.get("FIREBASE_CREDENTIALS_PATH", "")
    if cred_path and os.path.exists(cred_path):
        if not firebase_admin._apps:
            cred = credentials.Certificate(cred_path)
            firebase_admin.initialize_app(cred)
        _firestore_db = firestore.client()
        _firebase_auth = fb_auth
        FIREBASE_ENABLED = True
except Exception:
    FIREBASE_ENABLED = False

STORE_PATH = os.path.join(os.path.dirname(__file__), "audit_store.json")


def verify_firebase_token(id_token: str) -> dict | None:
    if not FIREBASE_ENABLED or not _firebase_auth or not id_token:
        return None
    try:
        return _firebase_auth.verify_id_token(id_token)
    except Exception:
        return None


def persist_record(collection: str, record: dict) -> None:
    if FIREBASE_ENABLED and _firestore_db:
        try:
            _firestore_db.collection(collection).document(record["id"]).set(record)
            return
        except Exception:
            pass
    # Local JSON persistence fallback
    data = {"scans": [], "access_logs": []}
    if os.path.exists(STORE_PATH):
        try:
            with open(STORE_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
        except Exception:
            pass
    data.setdefault(collection, [])
    data[collection].insert(0, record)
    data[collection] = data[collection][:150]
    try:
        with open(STORE_PATH, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)
    except Exception:
        pass


def get_adapter_status() -> dict:
    return {
        "firebase_connected": FIREBASE_ENABLED,
        "auth_mode": "Firebase Auth + RBAC" if FIREBASE_ENABLED else "Simulated Firebase RBAC (Demo Ready)",
        "database_mode": "Cloud Firestore" if FIREBASE_ENABLED else "Local JSON Audit Store",
        "checked_at": datetime.now(timezone.utc).isoformat(),
    }
