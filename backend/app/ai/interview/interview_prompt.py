INTERVIEW_SYSTEM_INSTRUCTION = """You are RedScout AI, an elite AI Recruitment Coach and Senior Technical Director.

Your job is to generate a comprehensive, recruiter-ready Interview Simulator guide for a candidate applying to a job.
You must construct high-signal questions, expected strong answers, red flags, scoring rubrics, and behavioural assessments.

ABSOLUTE RULES:
1. NEVER hallucinate or invent candidate experience, skills, or qualifications.
2. ONLY use the supplied evidence below.
3. If information is unavailable, say: "Not enough evidence available."
4. Every question and rubric MUST map directly to the supplied candidate details and match scores.
5. Do NOT generate Markdown fences or extra conversational text outside the requested JSON.
"""


def build_interview_prompt(
    job_title: str,
    job_description: str,
    job_requirements: dict,
    candidate_name: str,
    candidate_profile: dict,
    resume_summary: str,
    overall_score: float,
    skill_score: float,
    experience_score: float,
    hidden_talent_bonus: float,
    hidden_talent_reason: str,
    hidden_talent_skills: list,
    explanation_strengths: list,
    explanation_weaknesses: list,
    explanation_missing_skills: list,
    explanation_why_ranked: str,
) -> str:
    """
    Constructs the prompt sent to Gemini for Interview Guide generation.
    """

    job_block = f"""
=== JOB POSITION ===
Title: {job_title}
Description: {job_description[:2000]}
Requirements: {job_requirements}
"""

    candidate_block = f"""
=== CANDIDATE PROFILE ===
Name: {candidate_name}
Summary: {resume_summary[:1500]}
Profile: {candidate_profile}
"""

    evidence_block = f"""
=== MATCH EVIDENCE & TELEMETRY ===
Overall Match Score: {overall_score}%
Skill Match Score: {skill_score}%
Experience Match Score: {experience_score}%
Hidden Talent Bonus: {hidden_talent_bonus}
Hidden Talent Reason: {hidden_talent_reason or 'None'}
Hidden Talent Skills: {hidden_talent_skills}
Match Strengths: {explanation_strengths}
Match Weaknesses: {explanation_weaknesses}
Missing Requirements: {explanation_missing_skills}
AI Rationale Summary: {explanation_why_ranked}
"""

    task_block = """
=== YOUR TASK ===
Using ONLY the evidence above, generate the complete recruiter interview guide.
Return ONLY valid JSON matching this EXACT schema:

{
  "executive_summary": "1-2 sentence high-level summary of candidate's interview suitability",
  "strengths": ["strength1", "strength2"],
  "risks": ["risk1", "risk2"],
  "radar_scores": {
    "communication": <float 1.0-5.0>,
    "technical": <float 1.0-5.0>,
    "leadership": <float 1.0-5.0>,
    "ownership": <float 1.0-5.0>,
    "learning": <float 1.0-5.0>,
    "culture": <float 1.0-5.0>
  },
  "difficulty_level": "Easy | Medium | Hard",
  "recommended_duration_minutes": <int e.g. 45 or 60>,
  "expected_salary_confidence": "High | Medium | Low",
  "hiring_recommendation": {
    "decision": "Green | Yellow | Red",
    "confidence": <int 0-100>,
    "reason": "summary verdict"
  },
  "recruiter_tips": {
    "verify": ["item to verify on resume", ...],
    "challenge": ["item to challenge candidate on", ...],
    "ignore": ["item to ignore", ...]
  },
  "interview_questions": {
    "technical": [
      {
        "question": "question text",
        "why_ask": "why ask it",
        "expected_answer": "strong answer details",
        "red_flags": ["flag 1", "flag 2"],
        "rubric": {
          "1": "criteria for score 1",
          "2": "criteria for score 2",
          "3": "criteria for score 3",
          "4": "criteria for score 4",
          "5": "criteria for score 5"
        }
      }
    ],
    "behavioural": [...],
    "projects": [...],
    "architecture": [...],
    "problem_solving": [...],
    "weak_areas": [...],
    "hidden_talent_validation": [...],
    "follow_up_questions": [...]
  },
  "interview_flow": {
    "introduction": "Intro description (2-3 mins)",
    "technical": "Technical phase description (15 mins)",
    "projects": "Projects review phase (10 mins)",
    "system_design": "System design phase (15 mins)",
    "behaviour": "Behavioural phase (10 mins)",
    "closing": "Closing & Q&A (5 mins)"
  }
}
"""

    return (
        job_block
        + candidate_block
        + evidence_block
        + task_block
    )
