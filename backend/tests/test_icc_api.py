"""ICC Coaching Classes - Backend API Tests"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

@pytest.fixture(scope="module")
def admin_token():
    resp = requests.post(f"{BASE_URL}/api/auth/login", json={"email": "admin@icc.com", "password": "ICC@admin2025"})
    if resp.status_code == 200:
        return resp.json().get("token")
    pytest.skip(f"Admin login failed: {resp.status_code} {resp.text}")

@pytest.fixture(scope="module")
def auth_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}

# --- Public APIs ---
def test_courses_returns_4():
    resp = requests.get(f"{BASE_URL}/api/courses")
    assert resp.status_code == 200
    data = resp.json()
    assert "courses" in data
    assert len(data["courses"]) == 4

def test_testimonials_returns_3():
    resp = requests.get(f"{BASE_URL}/api/testimonials")
    assert resp.status_code == 200
    data = resp.json()
    assert "testimonials" in data
    assert len(data["testimonials"]) == 3

def test_results_returns_4():
    resp = requests.get(f"{BASE_URL}/api/results")
    assert resp.status_code == 200
    data = resp.json()
    assert "highlights" in data
    assert len(data["highlights"]) == 4

# --- Auth ---
def test_admin_login_success():
    resp = requests.post(f"{BASE_URL}/api/auth/login", json={"email": "admin@icc.com", "password": "ICC@admin2025"})
    assert resp.status_code == 200
    data = resp.json()
    assert "token" in data
    assert data["email"] == "admin@icc.com"

def test_admin_login_invalid():
    resp = requests.post(f"{BASE_URL}/api/auth/login", json={"email": "wrong@email.com", "password": "wrongpass"})
    assert resp.status_code == 401

# --- Inquiry ---
def test_create_inquiry():
    resp = requests.post(f"{BASE_URL}/api/inquiries", json={
        "name": "TEST_Student",
        "phone": "9876543210",
        "message": "Test inquiry"
    })
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "success"

def test_get_inquiries_requires_auth():
    resp = requests.get(f"{BASE_URL}/api/inquiries")
    assert resp.status_code == 401

def test_get_inquiries_with_auth(auth_headers):
    resp = requests.get(f"{BASE_URL}/api/inquiries", headers=auth_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, list)

# --- Admin Stats ---
def test_admin_stats(auth_headers):
    resp = requests.get(f"{BASE_URL}/api/admin/stats", headers=auth_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert "inquiries" in data
    assert "ai_chats" in data
    assert "content_generated" in data

# --- AI Chat ---
def test_chat():
    resp = requests.post(f"{BASE_URL}/api/chat", json={"message": "What is photosynthesis?"}, timeout=30)
    assert resp.status_code == 200
    data = resp.json()
    assert "response" in data
    assert "session_id" in data
    assert len(data["response"]) > 10

# --- Notes Generation ---
def test_generate_notes():
    resp = requests.post(f"{BASE_URL}/api/notes/generate", json={
        "subject": "Science",
        "chapter": "Photosynthesis",
        "board": "Maharashtra Board",
        "grade": "10th"
    }, timeout=60)
    assert resp.status_code == 200
    data = resp.json()
    assert "notes" in data
    assert len(data["notes"]) > 50

# --- Test Paper Generation ---
def test_generate_test_paper():
    resp = requests.post(f"{BASE_URL}/api/test-paper/generate", json={
        "subject": "Maths",
        "chapter": "Algebra",
        "board": "Maharashtra Board",
        "grade": "10th",
        "difficulty": "medium"
    }, timeout=60)
    assert resp.status_code == 200
    data = resp.json()
    assert "paper" in data
    assert len(data["paper"]) > 50

# --- Content Generation (Admin) ---
def test_content_generate_whatsapp(auth_headers):
    resp = requests.post(f"{BASE_URL}/api/content/generate", json={
        "content_type": "whatsapp",
        "topic": "Board exam preparation",
        "tone": "persuasive",
        "target": "students"
    }, headers=auth_headers, timeout=30)
    assert resp.status_code == 200
    data = resp.json()
    assert "content" in data

def test_content_generate_requires_auth():
    resp = requests.post(f"{BASE_URL}/api/content/generate", json={
        "content_type": "whatsapp",
        "topic": "Test",
        "tone": "persuasive",
        "target": "students"
    })
    assert resp.status_code == 401

def test_content_history(auth_headers):
    resp = requests.get(f"{BASE_URL}/api/content/history", headers=auth_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert "history" in data
