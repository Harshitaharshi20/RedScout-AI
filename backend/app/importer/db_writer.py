import uuid
from typing import List, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.models.candidate import Candidate
from backend.app.models.resume import Resume
from backend.app.models.enums import ResumeStatus
from backend.app.importer.types import ImportCandidate

class DatabaseWriter:
    """
    Writes Transformed Candidates and their generated Synthetic Resumes to PostgreSQL 
    in transactional batches, ensuring consistent Rollback on failure.
    """
    def __init__(self, session: AsyncSession, organization_id: uuid.UUID):
        self.session = session
        self.organization_id = organization_id

    async def insert_batch(self, candidates: List[Tuple[ImportCandidate, str]], dry_run: bool = False) -> List[uuid.UUID]:
        if not candidates:
            return []

        inserted_candidate_ids = []
        
        try:
            for candidate_obj, resume_md in candidates:
                source_id = candidate_obj.structured_profile.get('metadata', {}).get('source_id', 'unknown')
                
                resume = Resume(
                    organization_id=self.organization_id,
                    file_url=f"dataset://redrob/{source_id}",
                    raw_text=resume_md,
                    status=ResumeStatus.PROCESSED
                )
                self.session.add(resume)
                await self.session.flush()
                
                candidate = Candidate(
                    organization_id=self.organization_id,
                    resume_id=resume.id,
                    name=candidate_obj.name,
                    email=candidate_obj.email,
                    structured_profile=candidate_obj.structured_profile
                )
                self.session.add(candidate)
                await self.session.flush()
                
                inserted_candidate_ids.append(candidate.id)
                
            if dry_run:
                await self.session.rollback()
            else:
                await self.session.commit()
                
            return inserted_candidate_ids
            
        except Exception as e:
            await self.session.rollback()
            raise e
