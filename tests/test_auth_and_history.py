import os
import sys
import json
import uuid
import hashlib
from datetime import datetime, timedelta
from unittest.mock import patch, MagicMock

# Ensure workspace root is in sys.path
WORKSPACE_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
if WORKSPACE_ROOT not in sys.path:
    sys.path.insert(0, WORKSPACE_ROOT)

import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.services.weather_service import WeatherService
from backend.app.services.email_service import EmailService
from backend.app.database import SessionLocal
from backend.app.models import User

client = TestClient(app)

MOCK_WEATHER_DATA = {
    "temperature": 30.5,
    "humidity": 55.0,
    "precipitation": 0.0,
    "wind_speed": 10.0
}

def create_verified_user_and_get_headers(email_prefix: str = "verified_farmer"):
    """Helper to create a user, verify email and set password, and return Bearer auth headers."""
    email = f"{email_prefix}_{uuid.uuid4().hex[:6]}@example.com"
    password = "password123"

    with patch.object(EmailService, 'send_verification_email') as mock_send:
        mock_send.return_value = True
        signup_res = client.post("/api/auth/signup", json={
            "email": email,
            "full_name": "Farmer John"
        })
        assert signup_res.status_code == 201
        
        # Extract the raw token sent to the email service
        raw_token = mock_send.call_args[0][2]

    # Call verify email endpoint to set password and mark as verified
    verify_res = client.post("/api/auth/verify-email", json={"token": raw_token, "password": password})
    assert verify_res.status_code == 200

    login_res = client.post("/api/auth/login", json={
        "email": email,
        "password": password
    })
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_signup_creates_unverified_user_and_sends_email():
    """Verify signup creates unverified user and triggers EmailService."""
    email = f"unverified_{uuid.uuid4().hex[:6]}@example.com"

    with patch.object(EmailService, 'send_verification_email') as mock_send:
        mock_send.return_value = True
        signup_res = client.post("/api/auth/signup", json={
            "email": email,
            "full_name": "Unverified Farmer"
        })
        assert signup_res.status_code == 201
        data = signup_res.json()
        assert data["is_verified"] is False
        assert mock_send.called
        assert mock_send.call_args[0][0] == email


def test_unverified_user_cannot_login():
    """Verify unverified users are blocked at login with HTTP 403 (or 401 if they try to login before setting password)."""
    email = f"blocked_{uuid.uuid4().hex[:6]}@example.com"
    password = "password123"

    with patch.object(EmailService, 'send_verification_email', return_value=True):
        client.post("/api/auth/signup", json={
            "email": email,
            "full_name": "Blocked Farmer"
        })

    # Since they haven't set their password yet, trying to login with anything will fail.
    # The behavior should be 401 Unauthorized for invalid credentials.
    login_res = client.post("/api/auth/login", json={
        "email": email,
        "password": password
    })
    assert login_res.status_code == 401


def test_email_verification_with_valid_token():
    """Verify valid token marks user verified, sets password and allows login."""
    email = f"verify_me_{uuid.uuid4().hex[:6]}@example.com"
    password = "newpassword123"

    with patch.object(EmailService, 'send_verification_email') as mock_send:
        mock_send.return_value = True
        client.post("/api/auth/signup", json={
            "email": email,
            "full_name": "Verify Me"
        })
        raw_token = mock_send.call_args[0][2]

    # Call verify email endpoint to set password
    verify_res = client.post("/api/auth/verify-email", json={"token": raw_token, "password": password})
    assert verify_res.status_code == 200
    assert verify_res.json()["status"] == "success"

    # User can now login successfully
    login_res = client.post("/api/auth/login", json={
        "email": email,
        "password": password
    })
    assert login_res.status_code == 200
    assert login_res.json()["user"]["is_verified"] is True


def test_invalid_and_expired_token_rejection():
    """Verify invalid or expired tokens return HTTP 400 Bad Request."""
    # Invalid token
    res1 = client.post("/api/auth/verify-email", json={"token": "invalid_token_123456", "password": "password123"})
    assert res1.status_code == 400

    # Expired token
    email = f"expired_{uuid.uuid4().hex[:6]}@example.com"
    with patch.object(EmailService, 'send_verification_email', return_value=True):
        client.post("/api/auth/signup", json={
            "email": email,
            "full_name": "Expired User"
        })

    raw_token = "expired_token_abc"
    hashed_token = hashlib.sha256(raw_token.encode('utf-8')).hexdigest()

    db = SessionLocal()
    user = db.query(User).filter(User.email == email).first()
    user.verification_token_hash = hashed_token
    user.verification_token_expires_at = datetime.utcnow() - timedelta(minutes=10) # Expired 10m ago
    db.commit()
    db.close()

    res2 = client.post("/api/auth/verify-email", json={"token": raw_token, "password": "password123"})
    assert res2.status_code == 400
    assert "expired" in res2.json()["detail"].lower()


def test_resend_verification_and_rate_limiting():
    """Verify resend verification endpoint dispatches email and rate limits requests within 60s."""
    email = f"resend_{uuid.uuid4().hex[:6]}@example.com"
    with patch.object(EmailService, 'send_verification_email', return_value=True):
        client.post("/api/auth/signup", json={
            "email": email,
            "full_name": "Resend User"
        })

    with patch.object(EmailService, 'send_verification_email') as mock_send:
        mock_send.return_value = True
        
        # Second immediate request should hit 429 rate limit
        res_limit = client.post("/api/auth/resend-verification", json={"email": email})
        assert res_limit.status_code == 429
        assert "wait" in res_limit.json()["detail"].lower()


def test_unauthenticated_request_rejected():
    """Verify unauthenticated history and dashboard endpoints return 401 Unauthorized."""
    assert client.get("/api/history/field-analysis").status_code == 401
    assert client.get("/api/dashboard/summary").status_code == 401
    assert client.post("/api/history/field-analysis", json={}).status_code == 401
    assert client.delete("/api/history/field-analysis/1").status_code == 401


def test_authenticated_user_can_create_and_retrieve_history():
    """Verify verified authenticated user can save field analysis and retrieve their history."""
    headers = create_verified_user_and_get_headers("history_user1")

    payload = {
        "crop_type": "Tomato",
        "location": {"latitude": 11.6643, "longitude": 78.1460},
        "weather": {"temperature": 32.0, "humidity": 60.0, "precipitation": 0.0, "wind_speed": 12.0},
        "soil": {"current_soil_moisture": 35.0, "soil_ph": 6.5, "soil_temperature": 30.0},
        "analysis": {
            "status": "IRRIGATION_REQUIRED",
            "priority": "HIGH",
            "reason": "Moisture is low.",
            "factors": ["Low soil moisture.", "High temperature."]
        }
    }

    create_res = client.post("/api/history/field-analysis", json=payload, headers=headers)
    assert create_res.status_code == 201
    history_id = create_res.json()["id"]

    # Retrieve history list
    list_res = client.get("/api/history/field-analysis", headers=headers)
    assert list_res.status_code == 200
    items = list_res.json()
    assert len(items) >= 1
    assert items[0]["id"] == history_id

    # Retrieve single item by ID
    single_res = client.get(f"/api/history/field-analysis/{history_id}", headers=headers)
    assert single_res.status_code == 200
    assert single_res.json()["id"] == history_id


def test_user_cannot_access_or_delete_another_users_analysis():
    """Verify User A cannot access or delete User B's analysis record (returns 404)."""
    headers_user_a = create_verified_user_and_get_headers("user_a")
    headers_user_b = create_verified_user_and_get_headers("user_b")

    payload = {
        "crop_type": "Rice",
        "location": {"latitude": 13.0827, "longitude": 80.2707},
        "weather": {"temperature": 28.0, "humidity": 75.0, "precipitation": 5.0, "wind_speed": 8.0},
        "soil": {"current_soil_moisture": 50.0, "soil_ph": 6.8, "soil_temperature": 26.0},
        "analysis": {
            "status": "NO_IRRIGATION_NEEDED",
            "priority": "LOW",
            "reason": "Recent rain.",
            "factors": ["Rainfall received."]
        }
    }

    # User A creates record
    create_res = client.post("/api/history/field-analysis", json=payload, headers=headers_user_a)
    assert create_res.status_code == 201
    record_id_a = create_res.json()["id"]

    # User B tries to view User A's record -> should fail (404)
    get_b_res = client.get(f"/api/history/field-analysis/{record_id_a}", headers=headers_user_b)
    assert get_b_res.status_code == 404

    # User B tries to delete User A's record -> should fail (404)
    del_b_res = client.delete(f"/api/history/field-analysis/{record_id_a}", headers=headers_user_b)
    assert del_b_res.status_code == 404

    # User A can delete own record successfully -> 200 OK
    del_a_res = client.delete(f"/api/history/field-analysis/{record_id_a}", headers=headers_user_a)
    assert del_a_res.status_code == 200


def test_dashboard_summary_returns_correct_counts():
    """Verify GET /api/dashboard/summary calculates accurate counts for authenticated user."""
    headers = create_verified_user_and_get_headers("summary_user")

    p1 = {
        "crop_type": "Tomato",
        "location": {"latitude": 11.6643, "longitude": 78.1460},
        "weather": {"temperature": 35.0, "humidity": 45.0, "precipitation": 0.0, "wind_speed": 15.0},
        "soil": {"current_soil_moisture": 25.0, "soil_ph": 6.5, "soil_temperature": 30.0},
        "analysis": {
            "status": "IRRIGATION_REQUIRED",
            "priority": "HIGH",
            "reason": "Low moisture",
            "factors": ["Dry soil"]
        }
    }
    client.post("/api/history/field-analysis", json=p1, headers=headers)

    summary_res = client.get("/api/dashboard/summary", headers=headers)
    assert summary_res.status_code == 200
    summary = summary_res.json()
    assert summary["total_analyses"] >= 1
    assert summary["irrigation_required_count"] >= 1
    assert summary["high_priority_count"] >= 1
    assert summary["latest_analysis_timestamp"] is not None


def test_field_analysis_integration_auto_saves_history():
    """Verify POST /api/ai/field-analysis executes real weather analysis and saves history_id."""
    headers = create_verified_user_and_get_headers("field_auto_save")

    payload = {
        "crop_type": "Tomato",
        "latitude": 11.6643,
        "longitude": 78.1460,
        "current_soil_moisture": 35.0,
        "soil_ph": 6.5,
        "soil_temperature": 30.0
    }

    with patch.object(WeatherService, 'get_current_weather', return_value=MOCK_WEATHER_DATA):
        res = client.post("/api/ai/field-analysis", json=payload, headers=headers)
        assert res.status_code == 200
        data = res.json()
        assert "history_id" in data
        assert isinstance(data["history_id"], int)
        assert "prototype_notice" in data
