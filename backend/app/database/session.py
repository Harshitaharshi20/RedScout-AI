from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from backend.app.core.settings import settings
from backend.app.core.logging import logger

if not settings.DATABASE_URL:
    logger.warning("DATABASE_URL is not set. Database operations will fail.")

# Determine DB URL dynamically if test/prod differentiation is needed later
database_url = settings.DATABASE_URL or "postgresql+asyncpg://user:pass@localhost/db"

engine = create_async_engine(
    database_url,
    echo=settings.DEBUG,
    pool_pre_ping=True,
    pool_size=5,
    max_overflow=10
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)

async def get_db_session() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI Dependency for providing a safe transactional database session."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
        except Exception as e:
            logger.error(f"Database session error: {e}")
            await session.rollback()
            raise
        finally:
            await session.close()
