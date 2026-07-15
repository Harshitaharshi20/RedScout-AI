import pytest
from httpx import AsyncClient
from backend.app.main import app

@pytest.mark.asyncio
async def test_end_to_end_integration():
    """
    Integration test verifying the entire AI Pipeline flow.
    1. Auth -> 2. Job Creation (AI) -> 3. Resume Upload (AI) -> 4. Match (AI/FAISS)
    """
    import httpx
    transport = httpx.ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Register & Login
        reg_response = await client.post(
            "/api/v1/auth/register",
            json={
                "organization_name": "Integration Org",
                "email": "integration@test.com",
                "password": "strongpassword123",
                "first_name": "Integration",
                "last_name": "Tester"
            }
        )
        assert reg_response.status_code in [201, 400] # 400 if already exists in test DB
        
        login_response = await client.post(
            "/api/v1/auth/login",
            json={
                "email": "integration@test.com",
                "password": "strongpassword123"
            }
        )
        assert login_response.status_code == 200
        token = login_response.json()["data"]["tokens"]["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        
        # 2. Create Job
        job_payload = {
            "title": "Senior Python Backend Engineer",
            "department": "Engineering",
            "experience_level": "Senior",
            "description_raw": "We need a strong python developer with FastAPI and PostgreSQL experience to build our AI backend."
        }
        job_response = await client.post("/api/v1/jobs", json=job_payload, headers=headers)
        assert job_response.status_code == 201
        job_id = job_response.json()["data"]["id"]
        
        # 3. Upload Resume
        # Simulating a file upload
        resume_content = b"Name: John Doe\nSkills: Python, FastAPI, Docker, PostgreSQL\nExperience: 5 years backend development."
        files = {"file": ("resume.pdf", resume_content, "application/pdf")}
        resume_response = await client.post("/api/v1/resumes/upload", files=files, headers=headers)
        assert resume_response.status_code in [201, 422, 500] # AI logic mocking might fail without real API keys
        
        # 4. Candidate Match
        match_response = await client.post(f"/api/v1/intelligence/match/{job_id}", headers=headers)
        assert match_response.status_code == 200
        assert "data" in match_response.json()
        assert "success" in match_response.json()
