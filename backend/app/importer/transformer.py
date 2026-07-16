from datetime import datetime, timezone
from typing import Dict, Any, List
from backend.app.importer.types import ImportCandidate

class CandidateTransformer:
    """
    Transforms a validated RedRob dataset candidate into the strict `ImportCandidate`
    schema required by RedScout AI, preserving all original fields in metadata.
    """
    def __init__(self, source_name: str = "redrob_dataset"):
        self.source_name = source_name

    def transform(self, raw_candidate: Dict[str, Any]) -> ImportCandidate:
        try:
            candidate_id = raw_candidate.get("candidate_id", "UNKNOWN")
            profile = raw_candidate.get("profile", {})
            name = profile.get("anonymized_name", "Anonymous Candidate")
            summary = profile.get("summary", "")

            # Extract technical skills
            technical_skills = []
            for skill in raw_candidate.get("skills", []):
                if isinstance(skill, dict) and "name" in skill:
                    technical_skills.append(skill["name"])
                elif isinstance(skill, str):
                    technical_skills.append(skill)

            # Extract experience
            experience = []
            for job in raw_candidate.get("career_history", []):
                if not isinstance(job, dict):
                    continue
                start = job.get("start_date")
                end = job.get("end_date")
                duration = self._format_duration(start, end)
                
                experience.append({
                    "title": job.get("title", ""),
                    "company": job.get("company", ""),
                    "duration": duration,
                    "description": job.get("description", "")
                })

            # Extract education
            education = []
            for edu in raw_candidate.get("education", []):
                if not isinstance(edu, dict):
                    continue
                start = edu.get("start_year") or edu.get("start_date")
                end = edu.get("end_year") or edu.get("end_date")
                duration = self._format_duration(start, end)
                
                education.append({
                    "degree": edu.get("degree", ""),
                    "institution": edu.get("institution", ""),
                    "year": duration
                })

            # Extract certifications
            certifications = []
            for cert in raw_candidate.get("certifications", []):
                if isinstance(cert, dict) and "name" in cert:
                    certifications.append(cert["name"])
                elif isinstance(cert, str):
                    certifications.append(cert)

            # Extract languages
            languages = []
            for lang in raw_candidate.get("languages", []):
                if isinstance(lang, dict) and "language" in lang:
                    languages.append(lang["language"])
                elif isinstance(lang, str):
                    languages.append(lang)

            # Build metadata (Zero data loss constraint)
            metadata = {
                "source": self.source_name,
                "source_id": candidate_id,
                "imported_at": datetime.now(timezone.utc).isoformat(),
                "redrob_version": "v1",
                # Preserve raw data exactly
                "raw_profile": profile,
                "raw_skills": raw_candidate.get("skills", []),
                "raw_career_history": raw_candidate.get("career_history", []),
                "raw_education": raw_candidate.get("education", []),
                "raw_certifications": raw_candidate.get("certifications", []),
                "raw_languages": raw_candidate.get("languages", []),
                "redrob_signals": raw_candidate.get("redrob_signals", {})
            }

            structured_profile = {
                "candidate_summary": summary,
                "technical_skills": technical_skills,
                "soft_skills": [],
                "experience": experience,
                "education": education,
                "certifications": certifications,
                "languages": languages,
                "metadata": metadata
            }

            return ImportCandidate(
                name=name,
                email=None,
                structured_profile=structured_profile
            )
        except Exception as e:
            raise ValueError(f"Transformation failed: {e}")

    def _format_duration(self, start: Any, end: Any) -> str:
        s = str(start)[:4] if start else "Unknown"
        e = str(end)[:4] if end else "Present"
        if s == e and s != "Unknown":
            return s
        return f"{s} - {e}"
