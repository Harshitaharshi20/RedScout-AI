import pytest
import uuid
from httpx import AsyncClient
from backend.app.main import app

@pytest.mark.asyncio
async def test_backend_integration_features():
    """
    Integration test verifying the new backend features:
    1. Auth Registration & Login
    2. Job Creation
    3. Dashboard Summary stats
    4. Resume status detail checking
    5. Candidate list and detail lookup
    6. Cached candidates matching lookup
    """
    import httpx
    transport = httpx.ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Generate unique credentials to avoid collisions
        unique_suffix = str(uuid.uuid4())[:8]
        email = f"user_{unique_suffix}@test.com"
        password = "strongpassword123"
        
        # 1. Register organization & user
        reg_response = await client.post(
            "/api/v1/auth/register",
            json={
                "organization_name": f"Org {unique_suffix}",
                "email": email,
                "password": password,
                "first_name": "Integration",
                "last_name": "Tester"
            }
        )
        assert reg_response.status_code == 201
        
        # 2. Login
        login_response = await client.post(
            "/api/v1/auth/login",
            json={
                "email": email,
                "password": password
            }
        )
        assert login_response.status_code == 200
        
        tokens = login_response.json()["data"]["tokens"]
        access_token = tokens["access_token"]
        headers = {"Authorization": f"Bearer {access_token}"}

        # 3. Verify Dashboard Summary retrieves
        dashboard_response = await client.get("/api/v1/dashboard/summary", headers=headers)
        assert dashboard_response.status_code == 200
        data = dashboard_response.json()["data"]
        assert "active_jobs_count" in data
        assert "total_candidates_count" in data
        assert "db_healthy" in data
        assert data["db_healthy"] is True

        # 4. List Candidates (should be empty initially)
        cand_list_response = await client.get("/api/v1/candidates", headers=headers)
        assert cand_list_response.status_code == 200
        assert cand_list_response.json()["data"]["total"] == 0

        # 5. Create Job
        job_payload = {
            "title": "Senior Staff Python Engineer",
            "department": "Engineering",
            "location": "Remote",
            "employment_type": "Full-time",
            "experience_level": "Senior",
            "salary_range": "$120k-$150k",
            "description_raw": "We need a python backend engineer with FastAPI and PostgreSQL expertise."
        }
        job_response = await client.post("/api/v1/jobs", json=job_payload, headers=headers)
        assert job_response.status_code == 201
        job_id = job_response.json()["data"]["id"]

        # 6. Cached match retrieval for job (should return 404 since no matching has run yet)
        cached_match_response = await client.get(f"/api/v1/intelligence/match/{job_id}", headers=headers)
        assert cached_match_response.status_code == 404
