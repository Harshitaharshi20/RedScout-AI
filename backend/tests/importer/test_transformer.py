import pytest
from backend.app.importer.transformer import CandidateTransformer
from backend.app.importer.synthetic_resume import SyntheticResumeGenerator
from backend.app.importer.types import ImportCandidate

@pytest.fixture
def transformer():
    return CandidateTransformer(source_name="test_dataset")

@pytest.fixture
def resume_gen():
    return SyntheticResumeGenerator()

def test_transform_complete_candidate(transformer):
    raw = {
        "candidate_id": "CAND123",
        "profile": {
            "anonymized_name": "Test User",
            "summary": "A great engineer."
        },
        "skills": [{"name": "Python"}, "Java"],
        "career_history": [
            {
                "title": "Engineer",
                "company": "Tech Corp",
                "start_date": "2020-01",
                "end_date": "2022-01",
                "description": "Coded things."
            }
        ],
        "education": [
            {
                "degree": "B.S.",
                "institution": "University",
                "start_year": "2015",
                "end_year": "2019"
            }
        ],
        "certifications": ["AWS"],
        "languages": [{"language": "English"}, "Spanish"]
    }
    
    candidate = transformer.transform(raw)
    assert candidate.name == "Test User"
    
    prof = candidate.structured_profile
    assert prof["candidate_summary"] == "A great engineer."
    assert prof["technical_skills"] == ["Python", "Java"]
    assert prof["experience"][0]["title"] == "Engineer"
    assert prof["experience"][0]["duration"] == "2020 - 2022"
    assert prof["education"][0]["degree"] == "B.S."
    assert prof["education"][0]["year"] == "2015 - 2019"
    assert prof["certifications"] == ["AWS"]
    assert prof["languages"] == ["English", "Spanish"]
    
    meta = prof["metadata"]
    assert meta["source"] == "test_dataset"
    assert meta["source_id"] == "CAND123"
    assert meta["raw_profile"] == raw["profile"]
    assert "imported_at" in meta

def test_transform_minimal_candidate(transformer):
    raw = {"candidate_id": "CAND_MIN", "profile": {}}
    candidate = transformer.transform(raw)
    
    assert candidate.name == "Anonymous Candidate"
    assert candidate.structured_profile["technical_skills"] == []
    assert candidate.structured_profile["metadata"]["source_id"] == "CAND_MIN"

def test_synthetic_resume_generation(resume_gen, transformer):
    raw = {
        "profile": {"anonymized_name": "Test User", "summary": "Great"},
        "skills": ["Python"],
        "career_history": [{"title": "Dev", "company": "Inc"}],
        "education": [{"degree": "BS", "institution": "Uni"}]
    }
    candidate = transformer.transform(raw)
    md = resume_gen.generate(candidate)
    
    assert "# Test User" in md
    assert "## Summary" in md
    assert "Great" in md
    assert "## Skills" in md
    assert "* Python" in md
    assert "## Experience" in md
    assert "**Dev at Inc**" in md
    assert "## Education" in md
    assert "**Uni**" in md

def test_synthetic_resume_empty(resume_gen, transformer):
    candidate = transformer.transform({})
    md = resume_gen.generate(candidate)
    assert "# Anonymous Candidate" in md
    assert "## Summary" not in md
    assert "## Skills" not in md
