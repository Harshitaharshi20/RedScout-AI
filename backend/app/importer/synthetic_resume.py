from backend.app.importer.types import ImportCandidate

class SyntheticResumeGenerator:
    """
    Generates a structured, human-readable Markdown resume from an `ImportCandidate`
    to populate the `raw_text` field for downstream AI processing and UI display.
    """
    
    def generate(self, candidate: ImportCandidate) -> str:
        md = []
        name = candidate.name.strip() if candidate.name else "Anonymous Candidate"
        md.append(f"# {name}\n")
        
        prof = candidate.structured_profile or {}
        
        summary = prof.get("candidate_summary", "")
        if summary and isinstance(summary, str) and summary.strip():
            md.append("## Summary\n")
            md.append(f"{summary.strip()}\n")

        skills = prof.get("technical_skills", [])
        if skills and isinstance(skills, list):
            md.append("## Skills\n")
            for skill in skills:
                md.append(f"* {skill}")
            md.append("")

        experience = prof.get("experience", [])
        if experience and isinstance(experience, list):
            md.append("## Experience\n")
            for job in experience:
                if not isinstance(job, dict):
                    continue
                title = str(job.get("title", "Unknown Role")).strip()
                company = str(job.get("company", "Unknown Company")).strip()
                duration = str(job.get("duration", "")).strip()
                desc = str(job.get("description", "")).strip()
                
                md.append(f"**{title} at {company}**")
                if duration:
                    md.append(f"*{duration}*")
                if desc:
                    md.append(desc)
                md.append("") # newline between jobs

        education = prof.get("education", [])
        if education and isinstance(education, list):
            md.append("## Education\n")
            for edu in education:
                if not isinstance(edu, dict):
                    continue
                degree = str(edu.get("degree", "Degree")).strip()
                institution = str(edu.get("institution", "Institution")).strip()
                year = str(edu.get("year", "")).strip()
                
                md.append(f"**{institution}**")
                if year:
                    md.append(f"*{degree} ({year})*")
                else:
                    md.append(f"*{degree}*")
                md.append("")

        certifications = prof.get("certifications", [])
        if certifications and isinstance(certifications, list):
            md.append("## Certifications\n")
            for cert in certifications:
                md.append(f"* {cert}")
            md.append("")

        languages = prof.get("languages", [])
        if languages and isinstance(languages, list):
            md.append("## Languages\n")
            for lang in languages:
                md.append(f"* {lang}")
            md.append("")

        return "\n".join(md).strip()
