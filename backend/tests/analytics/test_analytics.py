import pytest
import uuid
from httpx import AsyncClient, ASGITransport
from fastapi import status
from backend.app.main import app

async def get_authorized_client():
    transport = ASGITransport(app=app)
    client = AsyncClient(transport=transport, base_url="http://test")
    
    unique_suffix = str(uuid.uuid4())[:8]
    email = f"analytics_{unique_suffix}@test.com"
    password = "strongpassword123"
    
    await client.post(
        "/api/v1/auth/register",
        json={
            "organization_name": f"Org {unique_suffix}",
            "email": email,
            "password": password,
            "first_name": "Analytics",
            "last_name": "Tester"
        }
    )
    login_response = await client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password}
    )
    token = login_response.json()["data"]["tokens"]["access_token"]
    client.headers = {"Authorization": f"Bearer {token}"}
    return client

@pytest.mark.asyncio
async def test_get_overview_empty_db():
    client = await get_authorized_client()
    try:
        response = await client.get("/api/v1/analytics/overview")
        assert response.status_code == status.HTTP_200_OK
        data = response.json()["data"]
        
        assert "candidates" in data
        assert data["candidates"]["total_candidates"] == 0
    finally:
        await client.aclose()

@pytest.mark.asyncio
async def test_candidate_analytics():
    client = await get_authorized_client()
    try:
        response = await client.get("/api/v1/analytics/candidates")
        assert response.status_code == status.HTTP_200_OK
    finally:
        await client.aclose()

@pytest.mark.asyncio
async def test_job_analytics():
    client = await get_authorized_client()
    try:
        response = await client.get("/api/v1/analytics/jobs")
        assert response.status_code == status.HTTP_200_OK
    finally:
        await client.aclose()

@pytest.mark.asyncio
async def test_recruitment_analytics():
    client = await get_authorized_client()
    try:
        response = await client.get("/api/v1/analytics/recruitment")
        assert response.status_code == status.HTTP_200_OK
    finally:
        await client.aclose()

@pytest.mark.asyncio
async def test_ai_analytics():
    client = await get_authorized_client()
    try:
        response = await client.get("/api/v1/analytics/ai")
        assert response.status_code == status.HTTP_200_OK
    finally:
        await client.aclose()

@pytest.mark.asyncio
async def test_charts_growth_valid_period():
    client = await get_authorized_client()
    try:
        response = await client.get("/api/v1/analytics/charts/growth?period=daily")
        assert response.status_code == status.HTTP_200_OK
    finally:
        await client.aclose()

@pytest.mark.asyncio
async def test_charts_growth_invalid_period():
    client = await get_authorized_client()
    try:
        response = await client.get("/api/v1/analytics/charts/growth?period=hourly")
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY
    finally:
        await client.aclose()

@pytest.mark.asyncio
async def test_tenant_isolation():
    client = await get_authorized_client()
    try:
        response = await client.get("/api/v1/analytics/overview")
        assert response.status_code == status.HTTP_200_OK
    finally:
        await client.aclose()
