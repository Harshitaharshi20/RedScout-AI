from io import BytesIO
from backend.app.documents.exceptions import DocumentExtractionException

try:
    from pypdf import PdfReader
except ImportError:
    PdfReader = None

class PDFExtractor:
    @staticmethod
    def extract(file_bytes: bytes) -> str:
        if not PdfReader:
            raise DocumentExtractionException("pypdf is not installed")
        try:
            reader = PdfReader(BytesIO(file_bytes))
            text = ""
            for page in reader.pages:
                text += page.extract_text() + "\n"
            return text
        except Exception as e:
            raise DocumentExtractionException(f"Failed to extract PDF: {str(e)}")
