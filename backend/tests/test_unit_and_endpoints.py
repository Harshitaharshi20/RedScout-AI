import pytest
import uuid
import httpx
from httpx import AsyncClient
from backend.app.main import app
from backend.app.models.enums import UserRole, ResumeStatus

@pytest.mark.asyncio
async def test_health_endpoints():
    transport = httpx.ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Liveness
        res_live = await client.get("/api/v1/health/live")
        assert res_live.status_code == 200
        assert res_live.json()["status"] == "ok"
        
        # Readiness
        res_ready = await client.get("/api/v1/health/ready")
        assert res_ready.status_code == 200
        assert "database" in res_ready.json()
        
        # General Health
        res_health = await client.get("/api/v1/health/")
        assert res_health.status_code == 200
        assert "gemini" in res_health.json()

@pytest.mark.asyncio
async def test_auth_flow():
    transport = httpx.ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        unique = str(uuid.uuid4())[:8]
        email = f"user_{unique}@test.com"
        
        # Register
        reg_payload = {
            "organization_name": f"Auth Flow Org {unique}",
            "email": email,
            "password": "strongpassword123",
            "first_name": "Auth",
            "last_name": "Tester"
        }
        res_reg = await client.post("/api/v1/auth/register", json=reg_payload)
        assert res_reg.status_code == 201
        
        # Register duplicate email should return validation/conflict error
        res_reg_dup = await client.post("/api/v1/auth/register", json=reg_payload)
        assert res_reg_dup.status_code == 400
        
        # Register validation error (missing required fields)
        res_reg_val = await client.post("/api/v1/auth/register", json={"email": "bad"})
        assert res_reg_val.status_code == 422
        
        # Login Success
        res_login = await client.post("/api/v1/auth/login", json={
            "email": email,
            "password": "strongpassword123"
        })
        assert res_login.status_code == 200
        data = res_login.json()["data"]
        access_token = data["tokens"]["access_token"]
        refresh_token = data["tokens"]["refresh_token"]
        
        # Login Failure (invalid password)
        res_login_fail = await client.post("/api/v1/auth/login", json={
            "email": email,
            "password": "wrongpassword"
        })
        assert res_login_fail.status_code == 401
        
        # Login Failure (non-existent user)
        res_login_nf = await client.post("/api/v1/auth/login", json={
            "email": "notexist@test.com",
            "password": "password"
        })
        assert res_login_nf.status_code == 401
        
        # Current User (Me)
        headers = {"Authorization": f"Bearer {access_token}"}
        res_me = await client.get("/api/v1/auth/me", headers=headers)
        assert res_me.status_code == 200
        assert res_me.json()["data"]["email"] == email
        
        # Current User (Unauthenticated)
        res_me_unauth = await client.get("/api/v1/auth/me")
        assert res_me_unauth.status_code == 401
        
        # Refresh Token
        res_ref = await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh_token})
        assert res_ref.status_code == 200
        assert "access_token" in res_ref.json()["data"]
        
        # Refresh Token Invalid
        res_ref_inv = await client.post("/api/v1/auth/refresh", json={"refresh_token": "bad_token"})
        assert res_ref_inv.status_code == 401

@pytest.mark.asyncio
async def test_jobs_flow():
    transport = httpx.ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Create user & auth headers
        unique = str(uuid.uuid4())[:8]
        reg_payload = {
            "organization_name": f"Jobs Org {unique}",
            "email": f"jobs_{unique}@test.com",
            "password": "password123",
            "first_name": "Jobs",
            "last_name": "Tester"
        }
        await client.post("/api/v1/auth/register", json=reg_payload)
        login_res = await client.post("/api/v1/auth/login", json={
            "email": f"jobs_{unique}@test.com",
            "password": "password123"
        })
        token = login_res.json()["data"]["tokens"]["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # Create Job Success
        job_payload = {
            "title": "FastAPI Architect",
            "description_raw": "Looking for a python backend FastAPI expert.",
            "department": "Engineering",
            "location": "Remote",
            "employment_type": "Full-time",
            "experience_level": "Senior",
            "salary_range": "$130k-$160k"
        }
        res_create = await client.post("/api/v1/jobs", json=job_payload, headers=headers)
        assert res_create.status_code == 201
        job_id = res_create.json()["data"]["id"]
        
        # Create Job Unauthorized (No Headers)
        res_unauth = await client.post("/api/v1/jobs", json=job_payload)
        assert res_unauth.status_code == 401
        
        # Get Job Success
        res_get = await client.get(f"/api/v1/jobs/{job_id}", headers=headers)
        assert res_get.status_code == 200
        assert res_get.json()["data"]["title"] == "FastAPI Architect"
        
        # Get Job Not Found (Invalid ID)
        res_get_nf = await client.get(f"/api/v1/jobs/{uuid.uuid4()}", headers=headers)
        assert res_get_nf.status_code == 404
        
        # Update Job
        update_payload = {"title": "Lead FastAPI Architect"}
        res_up = await client.patch(f"/api/v1/jobs/{job_id}", json=update_payload, headers=headers)
        assert res_up.status_code == 200
        assert res_up.json()["data"]["title"] == "Lead FastAPI Architect"
        
        # List Jobs
        res_list = await client.get("/api/v1/jobs", headers=headers)
        assert res_list.status_code == 200
        assert res_list.json()["data"]["total"] == 1
        
        # Delete/Archive Job
        res_del = await client.delete(f"/api/v1/jobs/{job_id}", headers=headers)
        assert res_del.status_code == 200

@pytest.mark.asyncio
async def test_resumes_and_candidates():
    transport = httpx.ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Create user & auth headers for Org A
        unique_a = str(uuid.uuid4())[:8]
        await client.post("/api/v1/auth/register", json={
            "organization_name": f"Org A {unique_a}",
            "email": f"org_a_{unique_a}@test.com",
            "password": "password123",
            "first_name": "OrgA",
            "last_name": "Tester"
        })
        login_a = await client.post("/api/v1/auth/login", json={
            "email": f"org_a_{unique_a}@test.com",
            "password": "password123"
        })
        token_a = login_a.json()["data"]["tokens"]["access_token"]
        headers_a = {"Authorization": f"Bearer {token_a}"}

        # Create user & auth headers for Org B (to test tenant isolation)
        unique_b = str(uuid.uuid4())[:8]
        await client.post("/api/v1/auth/register", json={
            "organization_name": f"Org B {unique_b}",
            "email": f"org_b_{unique_b}@test.com",
            "password": "password123",
            "first_name": "OrgB",
            "last_name": "Tester"
        })
        login_b = await client.post("/api/v1/auth/login", json={
            "email": f"org_b_{unique_b}@test.com",
            "password": "password123"
        })
        token_b = login_b.json()["data"]["tokens"]["access_token"]
        headers_b = {"Authorization": f"Bearer {token_b}"}

        # 1. Resume Upload Invalid Format
        files_bad = {"file": ("resume.txt", b"Raw text resume content", "text/plain")}
        res_bad = await client.post("/api/v1/resumes/upload", files=files_bad, headers=headers_a)
        assert res_bad.status_code == 400
        
        # 2. Resume Upload Success (Org A)
        resume_bytes = b"Name: Alice Smith\nSkills: Python, FastAPI\nExperience: 3 years dev"
        files_ok = {"file": ("resume.pdf", resume_bytes, "application/pdf")}
        res_ok = await client.post("/api/v1/resumes/upload", files=files_ok, headers=headers_a)
        assert res_ok.status_code == 201
        resume_id = res_ok.json()["data"]["id"]
        
        # 3. Get Resume Status Detail (Org A)
        res_stat = await client.get(f"/api/v1/resumes/{resume_id}", headers=headers_a)
        assert res_stat.status_code == 200
        
        # 4. Get Resume Status Detail (Org B - Access Denied / Not Found)
        res_stat_b = await client.get(f"/api/v1/resumes/{resume_id}", headers=headers_b)
        assert res_stat_b.status_code == 404
        
        # 5. List Resumes
        res_list = await client.get("/api/v1/resumes", headers=headers_a)
        assert res_list.status_code == 200
        assert res_list.json()["data"]["total"] == 1
        
        # 6. List Candidates (should have Alice Smith now)
        res_cand_list = await client.get("/api/v1/candidates", headers=headers_a)
        assert res_cand_list.status_code == 200
        assert res_cand_list.json()["data"]["total"] == 1
        candidate_id = res_cand_list.json()["data"]["items"][0]["id"]
        
        # 7. Get Candidate Details (Org A)
        res_cand_get = await client.get(f"/api/v1/candidates/{candidate_id}", headers=headers_a)
        assert res_cand_get.status_code == 200
        assert res_cand_get.json()["data"]["name"] == "resume" # fallback name based on mock
        
        # 8. Get Candidate Details Tenant Isolation (Org B - Access Denied / Not Found)
        res_cand_get_b = await client.get(f"/api/v1/candidates/{candidate_id}", headers=headers_b)
        assert res_cand_get_b.status_code == 404

@pytest.mark.asyncio
async def test_matching_and_dashboard():
    transport = httpx.ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Create user & auth headers
        unique = str(uuid.uuid4())[:8]
        reg_payload = {
            "organization_name": f"Matching Org {unique}",
            "email": f"matching_{unique}@test.com",
            "password": "password123",
            "first_name": "Matching",
            "last_name": "Tester"
        }
        await client.post("/api/v1/auth/register", json=reg_payload)
        login_res = await client.post("/api/v1/auth/login", json={
            "email": f"matching_{unique}@test.com",
            "password": "password123"
        })
        token = login_res.json()["data"]["tokens"]["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Create Job
        job_payload = {
            "title": "Machine Learning Engineer",
            "description_raw": "Python PyTorch scikit-learn engineer role.",
            "department": "AI",
            "location": "Remote",
            "employment_type": "Full-time",
            "experience_level": "Senior"
        }
        res_job = await client.post("/api/v1/jobs", json=job_payload, headers=headers)
        job_id = res_job.json()["data"]["id"]

        # Upload Resume
        resume_bytes = b"Name: Bob Johnson\nSkills: Python, PyTorch, scikit-learn"
        files = {"file": ("resume_bob.pdf", resume_bytes, "application/pdf")}
        await client.post("/api/v1/resumes/upload", files=files, headers=headers)

        # 1. Matching API: Execute Pipeline (POST)
        res_match_exec = await client.post(f"/api/v1/intelligence/match/{job_id}", headers=headers)
        assert res_match_exec.status_code == 200
        
        # 2. Matching API: Retrieve Cached Rankings (GET)
        res_match_get = await client.get(f"/api/v1/intelligence/match/{job_id}", headers=headers)
        assert res_match_get.status_code == 200
        assert len(res_match_get.json()["data"]) >= 1
        
        # 3. Matching API: Retrieve Cached Rankings for Invalid Job
        res_match_get_bad = await client.get(f"/api/v1/intelligence/match/{uuid.uuid4()}", headers=headers)
        assert res_match_get_bad.status_code == 404
        
        # 4. Verify Dashboard Summary
        res_dash = await client.get("/api/v1/dashboard/summary", headers=headers)
        assert res_dash.status_code == 200
        dash_data = res_dash.json()["data"]
        assert dash_data["active_jobs_count"] == 1
        assert dash_data["total_candidates_count"] == 1
        assert dash_data["db_healthy"] is True
        assert dash_data["system_status"]["postgres_connected"] is True

@pytest.mark.asyncio
async def test_extra_edge_cases():
    transport = httpx.ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Create user & auth headers
        unique = str(uuid.uuid4())[:8]
        reg_payload = {
            "organization_name": f"Edge Case Org {unique}",
            "email": f"edge_{unique}@test.com",
            "password": "password123",
            "first_name": "Edge",
            "last_name": "Tester"
        }
        await client.post("/api/v1/auth/register", json=reg_payload)
        login_res = await client.post("/api/v1/auth/login", json={
            "email": f"edge_{unique}@test.com",
            "password": "password123"
        })
        token = login_res.json()["data"]["tokens"]["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 1. Retrieve Candidate Info Not Found (not existing candidate -> 404)
        res_cand_up = await client.get(f"/api/v1/candidates/{uuid.uuid4()}", headers=headers)
        assert res_cand_up.status_code == 404

        # 2. Update Job Validation Error (invalid types)
        # Create Job
        job_payload = {
            "title": "Edge Case Job",
            "description_raw": "Python Developer",
            "department": "Engineering"
        }
        res_job = await client.post("/api/v1/jobs", json=job_payload, headers=headers)
        job_id = res_job.json()["data"]["id"]
        res_job_bad_up = await client.patch(f"/api/v1/jobs/{job_id}", json={"title": "a"}, headers=headers)
        assert res_job_bad_up.status_code == 422

        # 3. Retrieve non-existing resume status (404)
        res_res_nf = await client.get(f"/api/v1/resumes/{uuid.uuid4()}", headers=headers)
        assert res_res_nf.status_code == 404
        
        # 4. Job match execution for invalid job (200 OK with empty list)
        res_match_bad = await client.post(f"/api/v1/intelligence/match/{uuid.uuid4()}", headers=headers)
        assert res_match_bad.status_code == 200
        assert res_match_bad.json()["data"] == []

