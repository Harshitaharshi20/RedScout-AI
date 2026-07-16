import pytest
import uuid
from httpx import AsyncClient, ASGITransport
from fastapi import status
from backend.app.main import app
from backend.tests.ai.test_copilot import _setup_client_with_job_and_candidate


@pytest.mark.asyncio
async def test_interview_success():
    """Register, create job, upload resume, generate interview simulator report."""
    client, job_id, candidate_id = await _setup_client_with_job_and_candidate()
    if not candidate_id:
        pytest.skip("No candidate created - resume processing skipped")

    response = await client.post(
        "/api/v1/ai/interview",
        json={"job_id": job_id, "candidate_id": candidate_id},
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["success"] is True
    assert data["message"] == "AI Interview Guide generated successfully"
    report = data["data"]
    assert "executive_summary" in report
    assert "strengths" in report
    assert "risks" in report
    assert "radar_scores" in report
    assert "difficulty_level" in report
    assert "recommended_duration_minutes" in report
    assert "expected_salary_confidence" in report
    assert "hiring_recommendation" in report
    assert "recruiter_tips" in report
    assert "interview_questions" in report
    assert "interview_flow" in report


@pytest.mark.asyncio
async def test_interview_unauthorized():
    """Tests that unauthenticated calls return 401."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post(
            "/api/v1/ai/interview",
            json={"job_id": str(uuid.uuid4()), "candidate_id": str(uuid.uuid4())},
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.asyncio
async def test_interview_not_found():
    """Tests that valid UUIDs that do not exist return 404."""
    client, job_id, candidate_id = await _setup_client_with_job_and_candidate()
    response = await client.post(
        "/api/v1/ai/interview",
        json={"job_id": str(uuid.uuid4()), "candidate_id": candidate_id},
    )
    assert response.status_code == status.HTTP_404_NOT_FOUND


@pytest.mark.asyncio
async def test_interview_invalid_uuid():
    """Tests that invalid UUID strings return 422."""
    client, job_id, candidate_id = await _setup_client_with_job_and_candidate()
    response = await client.post(
        "/api/v1/ai/interview",
        json={"job_id": "not-a-uuid", "candidate_id": candidate_id},
    )
    assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY
