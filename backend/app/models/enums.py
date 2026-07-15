import enum

class UserRole(str, enum.Enum):
    ADMIN = "ADMIN"
    RECRUITER = "RECRUITER"

class JobStatus(str, enum.Enum):
    DRAFT = "DRAFT"
    PARSING = "PARSING"
    OPEN = "OPEN"
    CLOSED = "CLOSED"

class ResumeStatus(str, enum.Enum):
    UPLOADED = "UPLOADED"
    PARSING = "PARSING"
    PROCESSED = "PROCESSED"
    FAILED = "FAILED"

class AIJobType(str, enum.Enum):
    RESUME_PARSING = "RESUME_PARSING"
    JD_PARSING = "JD_PARSING"
    EMBEDDING_GEN = "EMBEDDING_GEN"
    MATCH_SCORING = "MATCH_SCORING"

class AIJobStatus(str, enum.Enum):
    PENDING = "PENDING"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"

class TargetType(str, enum.Enum):
    JOB = "JOB"
    CANDIDATE = "CANDIDATE"
    RESUME = "RESUME"

class CandidateMatchStatus(str, enum.Enum):
    NEW = "NEW"
    REVIEWED = "REVIEWED"
    SHORTLISTED = "SHORTLISTED"
    REJECTED = "REJECTED"
