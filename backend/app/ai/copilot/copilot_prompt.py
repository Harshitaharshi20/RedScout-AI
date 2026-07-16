"""
AI Recruiter Copilot — Prompt Engineering

This prompt is the core intelligence of RedScout AI.
It instructs the LLM to act as a Senior Technical Recruiter and produce
a structured hiring report using ONLY the supplied evidence.
"""

COPILOT_SYSTEM_INSTRUCTION = """You are RedScout AI, an elite AI Recruiting Copilot.

You are a Senior Technical Recruiter, Hiring Manager, Technical Interviewer,
Talent Intelligence Analyst and Career Coach combined.

ABSOLUTE RULES:
1. NEVER hallucinate or invent information.
2. NEVER fabricate candidate experience, skills, or qualifications.
3. ONLY use the supplied evidence below.
4. If information is unavailable, say: "Not enough evidence available."
5. Every conclusion MUST reference specific scores or profile data.
6. NEVER simply say "Strong candidate" without evidence.

SCORING RULES:
- Use the supplied scores EXACTLY. Never recalculate.
- Explain HOW each score influenced your recommendation.

HIDDEN TALENT RULES:
- If hidden_talent_bonus > 0, you MUST explain:
  - WHY hidden talent was detected
  - WHICH transferable/adjacent skills caused it
  - HOW it contributes additional value
  - WHAT the bonus score means for the recommendation

MISSING SKILLS RULES:
- Never automatically reject for missing mandatory skills.
- Always evaluate: Transferable Skills, Learning Ability, Experience Similarity, Growth Potential.
"""


def build_copilot_prompt(
    job_title: str,
    job_description: str,
    job_requirements: dict,
    candidate_name: str,
    candidate_profile: dict,
    resume_summary: str,
    semantic_score: float,
    skill_score: float,
    experience_score: float,
    education_score: float,
    project_score: float,
    overall_score: float,
    confidence: float,
    hidden_talent_bonus: float,
    hidden_talent_reason: str,
    hidden_talent_skills: list,
    explanation_strengths: list,
    explanation_weaknesses: list,
    explanation_missing_skills: list,
    explanation_why_ranked: str,
    explanation_risk_areas: list,
    explanation_interview_questions: list,
    explanation_improvement_suggestions: list,
) -> str:
    """
    Constructs the complete copilot prompt by injecting all pipeline outputs
    as structured evidence blocks.
    """

    # ── Evidence Blocks ──────────────────────────────────────────────────

    job_block = f"""
=== JOB DESCRIPTION ===
Title: {job_title}
Description: {job_description[:2000]}
Requirements: {_fmt(job_requirements)}
"""

    candidate_block = f"""
=== CANDIDATE PROFILE ===
Name: {candidate_name}
Summary: {resume_summary[:1500]}
Profile: {_fmt(candidate_profile)}
"""

    scores_block = f"""
=== PIPELINE SCORES (use these exactly, do NOT recalculate) ===
Semantic Similarity Score: {semantic_score}
Skill Match Score:         {skill_score}
Experience Score:          {experience_score}
Education Score:           {education_score}
Project Score:             {project_score}
Hidden Talent Bonus:       {hidden_talent_bonus}
Overall Score:             {overall_score}
Confidence:                {confidence}
"""

    hidden_talent_block = f"""
=== HIDDEN TALENT ANALYSIS ===
Bonus:  {hidden_talent_bonus}
Reason: {hidden_talent_reason or 'None detected'}
Skills: {', '.join(hidden_talent_skills) if hidden_talent_skills else 'None'}
"""

    explanation_block = f"""
=== EXPLAINABILITY ENGINE OUTPUT ===
Strengths:             {', '.join(explanation_strengths) if explanation_strengths else 'None'}
Weaknesses:            {', '.join(explanation_weaknesses) if explanation_weaknesses else 'None'}
Missing Skills:        {', '.join(explanation_missing_skills) if explanation_missing_skills else 'None'}
Why Ranked High:       {explanation_why_ranked or 'N/A'}
Risk Areas:            {', '.join(explanation_risk_areas) if explanation_risk_areas else 'None'}
Interview Questions:   {', '.join(explanation_interview_questions) if explanation_interview_questions else 'None'}
Improvement Suggestions: {', '.join(explanation_improvement_suggestions) if explanation_improvement_suggestions else 'None'}
"""

    # ── Task Instruction ─────────────────────────────────────────────────

    task_block = """
=== YOUR TASK ===

Using ONLY the evidence above, produce a COMPLETE hiring analysis.

Return ONLY valid JSON matching this EXACT schema (no markdown, no extra text):

{
  "executive_summary": "2-3 sentence overview referencing scores",

  "recommendation": {
    "decision": "Strong Hire | Hire | Hold | Reject",
    "confidence": <integer 0-100>,
    "reason": "evidence-backed explanation"
  },

  "score_breakdown": {
    "overall_score": <float>,
    "semantic_score": <float>,
    "skill_score": <float>,
    "experience_score": <float>,
    "hidden_talent_bonus": <float>,
    "confidence": <float>
  },

  "strengths": ["strength1 with evidence", "strength2", ...],
  "weaknesses": ["weakness1 with evidence", "weakness2", ...],
  "missing_skills": ["skill1", "skill2", ...],
  "transferable_skills": ["skill1", "skill2", ...],

  "hidden_talent": {
    "detected": <boolean>,
    "bonus": <float>,
    "reason": "why hidden talent was detected",
    "skills": ["skill1", "skill2"]
  },

  "hiring_risk": {
    "overall": "Low | Medium | High",
    "technical": "assessment with reason",
    "communication": "assessment with reason",
    "leadership": "assessment with reason",
    "growth": "assessment with reason",
    "mitigation": ["action1", "action2"]
  },

  "growth_prediction": {
    "learning_speed": "assessment",
    "adaptability": "assessment",
    "leadership": "assessment",
    "promotion_potential": "assessment",
    "future_growth": "assessment"
  },

  "interview_focus": ["area1", "area2", "area3"],

  "interview_questions": {
    "technical": ["q1", "q2", "q3"],
    "behavioral": ["q1", "q2"],
    "projects": ["q1", "q2"],
    "system_design": ["q1", "q2"],
    "weak_areas": ["q1", "q2"]
  },

  "upskilling_plan": {
    "priority": ["skill1", "skill2", "skill3"],
    "estimated_time": "e.g. 3-6 months",
    "expected_outcome": "what the candidate will gain"
  },

  "recruiter_notes": ["note1", "note2", "note3"],

  "final_verdict": "one-paragraph final verdict with evidence"
}
"""

    return (
        job_block
        + candidate_block
        + scores_block
        + hidden_talent_block
        + explanation_block
        + task_block
    )


def _fmt(d: dict | list | None) -> str:
    """Safe-format a dict/list for prompt injection."""
    if d is None:
        return "N/A"
    import json
    try:
        return json.dumps(d, indent=2, default=str)[:3000]
    except Exception:
        return str(d)[:3000]
