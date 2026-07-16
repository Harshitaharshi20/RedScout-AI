import pytest
import uuid
from unittest.mock import AsyncMock, MagicMock
from backend.app.importer.duplicate_detector import DuplicateDetector
from backend.app.importer.db_writer import DatabaseWriter
from backend.app.importer.types import ImportCandidate

@pytest.fixture
def mock_session():
    session = AsyncMock()
    # For execute().all()
    mock_result = MagicMock()
    mock_result.all.return_value = [("CAND1",), ("CAND2",)]
    session.execute.return_value = mock_result
    return session

@pytest.mark.asyncio
async def test_duplicate_detector(mock_session):
    detector = DuplicateDetector(mock_session)
    org_id = uuid.uuid4()
    
    existing = await detector.get_existing_source_ids(org_id, "test_source", ["CAND1", "CAND2", "CAND3"])
    
    assert "CAND1" in existing
    assert "CAND2" in existing
    assert "CAND3" not in existing
    mock_session.execute.assert_called_once()

@pytest.mark.asyncio
async def test_duplicate_detector_empty(mock_session):
    detector = DuplicateDetector(mock_session)
    org_id = uuid.uuid4()
    existing = await detector.get_existing_source_ids(org_id, "test_source", [])
    assert len(existing) == 0
    mock_session.execute.assert_not_called()

@pytest.mark.asyncio
async def test_db_writer_insert(mock_session):
    org_id = uuid.uuid4()
    writer = DatabaseWriter(mock_session, org_id)
    
    cand = ImportCandidate(name="Test", email=None, structured_profile={"metadata": {"source_id": "CAND1"}})
    resume_md = "# Resume"
    
    ids = await writer.insert_batch([(cand, resume_md)], dry_run=False)
    
    assert mock_session.add.call_count == 2 # 1 Resume, 1 Candidate
    assert mock_session.flush.call_count == 2
    mock_session.commit.assert_called_once()
    mock_session.rollback.assert_not_called()

@pytest.mark.asyncio
async def test_db_writer_dry_run(mock_session):
    org_id = uuid.uuid4()
    writer = DatabaseWriter(mock_session, org_id)
    
    cand = ImportCandidate(name="Test", email=None, structured_profile={"metadata": {"source_id": "CAND1"}})
    resume_md = "# Resume"
    
    ids = await writer.insert_batch([(cand, resume_md)], dry_run=True)
    
    assert mock_session.add.call_count == 2 
    mock_session.commit.assert_not_called()
    mock_session.rollback.assert_called_once()

@pytest.mark.asyncio
async def test_db_writer_rollback_on_failure(mock_session):
    org_id = uuid.uuid4()
    writer = DatabaseWriter(mock_session, org_id)
    
    mock_session.flush.side_effect = Exception("DB Error")
    
    cand = ImportCandidate(name="Test", email=None, structured_profile={"metadata": {"source_id": "CAND1"}})
    
    with pytest.raises(Exception, match="DB Error"):
        await writer.insert_batch([(cand, "# Resume")])
        
    mock_session.rollback.assert_called_once()
