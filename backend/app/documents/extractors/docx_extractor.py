from io import BytesIO
from backend.app.documents.exceptions import DocumentExtractionException

try:
    import docx
except ImportError:
    docx = None

class DOCXExtractor:
    @staticmethod
    def extract(file_bytes: bytes) -> str:
        if not docx:
            raise DocumentExtractionException("python-docx is not installed")
        try:
            doc = docx.Document(BytesIO(file_bytes))
            return "\n".join([paragraph.text for paragraph in doc.paragraphs])
        except Exception as e:
            raise DocumentExtractionException(f"Failed to extract DOCX: {str(e)}")
