import uuid
import asyncio
import os
import logging
from typing import Sequence
from fastapi import UploadFile, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.core.settings import settings
from backend.app.documents.normalizer import DocumentNormalizer
from backend.app.documents.exceptions import DocumentExtractionException
from backend.app.models.resume import Resume
from backend.app.models.candidate import Candidate
from backend.app.models.enums import ResumeStatus, AIJobType, AIJobStatus, TargetType
from backend.app.repositories.resume import resume_repo
from backend.app.repositories.candidate import candidate_repo
from backend.app.repositories.ai_processing_job import ai_job_repo
from backend.app.services.ai.resume_analyzer import ai_resume_service
from datetime import datetime, timezone

logger = logging.getLogger(__name__)

class ResumeService:
    async def process_upload(self, db: AsyncSession, file: UploadFile, org_id: uuid.UUID) -> Resume:
        logger.info(f"Resume Uploaded: {file.filename} by org {org_id}")
        
        # Security: Validate file type
        ext = os.path.splitext(file.filename)[1].lower()
        if ext not in [".pdf", ".docx"]:
            raise HTTPException(status_code=400, detail="Unsupported file format. Must be PDF or DOCX.")

        # Read bytes
        file_bytes = await file.read()
        
        # Security: Validate file size (e.g. 10MB)
        if len(file_bytes) > settings.MAX_UPLOAD_SIZE:
            raise HTTPException(status_code=413, detail="File too large")
            
        # Create Resume Record
        os.makedirs(settings.UPLOAD_DIRECTORY, exist_ok=True)
        safe_filename = f"{uuid.uuid4()}{ext}"
        file_path = os.path.join(settings.UPLOAD_DIRECTORY, safe_filename)
        
        with open(file_path, "wb") as f:
            f.write(file_bytes)
            
        resume_data = {
            "organization_id": org_id,
            "file_url": file_path,
            "status": ResumeStatus.UPLOADED
        }
        
        resume = resume_repo.create(db, resume_data)
        await db.commit()
        await db.refresh(resume)
        
        # Create AI Processing Job
        ai_job_data = {
            "job_type": AIJobType.RESUME_PARSING,
            "target_type": TargetType.RESUME.value,
            "target_id": resume.id,
            "status": AIJobStatus.PENDING
        }
        ai_job = ai_job_repo.create(db, ai_job_data)
        await db.commit()
        await db.refresh(ai_job)
        
        try:
            logger.info("Extraction Started")
            ai_job.status = AIJobStatus.IN_PROGRESS
            ai_job.started_at = datetime.now(timezone.utc)
            resume.status = ResumeStatus.PARSING
            await db.commit()
            
            clean_text = await asyncio.to_thread(DocumentNormalizer.normalize, file_bytes, safe_filename)
            logger.info("Extraction Finished")
            
            # Save raw text
            resume.raw_text = clean_text
            await db.commit()
            
            # AI Intelligence
            logger.info("Gemini Started")
            structured_profile = await ai_resume_service.analyze_resume(clean_text)
            logger.info("Gemini Finished")
            
            if structured_profile:
                # Candidate Generation
                candidate_data = {
                    "organization_id": org_id,
                    "resume_id": resume.id,
                    "name": self._extract_name(structured_profile, file.filename),
                    "email": "extracted@email.com", # Mock for MVP brevity, would come from structured_profile
                    "structured_profile": structured_profile
                }
                candidate = candidate_repo.create(db, candidate_data)
                
                resume.status = ResumeStatus.PROCESSED
                ai_job.status = AIJobStatus.COMPLETED
                ai_job.completed_at = datetime.now(timezone.utc)
                logger.info("Candidate Generated")
            else:
                resume.status = ResumeStatus.FAILED
                ai_job.status = AIJobStatus.FAILED
                ai_job.error_message = "AI returned invalid structure"
                logger.error("Processing Failed")
                
            await db.commit()
            
        except DocumentExtractionException as e:
            logger.error(f"Processing Failed: {str(e)}")
            resume.status = ResumeStatus.FAILED
            ai_job.status = AIJobStatus.FAILED
            ai_job.error_message = str(e)
            await db.commit()
            raise HTTPException(status_code=422, detail=str(e))
        except Exception as e:
            logger.error(f"Processing Failed: {str(e)}")
            resume.status = ResumeStatus.FAILED
            ai_job.status = AIJobStatus.FAILED
            ai_job.error_message = "Internal processing error"
            await db.commit()
            
        await db.refresh(resume)
        return resume
        
    def _extract_name(self, profile: dict, filename: str) -> str:
        # Fallback logic if name is missing from AI prompt 
        return filename.split(".")[0]

    async def list_resumes(self, db: AsyncSession, org_id: uuid.UUID, skip: int = 0, limit: int = 100) -> tuple[Sequence[Resume], int]:
        return await resume_repo.list_by_org(db, org_id, skip, limit)

resume_service = ResumeService()
