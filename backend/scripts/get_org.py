import asyncio
import sys
import os
sys.path.insert(0, os.path.abspath('.'))
from backend.app.database.session import AsyncSessionLocal
from sqlalchemy import text

async def get_org():
    async with AsyncSessionLocal() as session:
        res = await session.execute(text('SELECT id FROM organizations LIMIT 1'))
        org_id = res.scalar()
        if not org_id:
            print("NO_ORG_FOUND")
            # Create one
            org_id = await session.execute(text("INSERT INTO organizations (id, name, created_at, updated_at) VALUES (gen_random_uuid(), 'Test Org', now(), now()) RETURNING id"))
            org_id = org_id.scalar()
            await session.commit()
            print("CREATED ORG_ID:", org_id)
        else:
            print("ORG_ID:", org_id)

if __name__ == '__main__':
    asyncio.run(get_org())
