from backend.app.documents.extractors.pdf_extractor import PDFExtractor
from backend.app.documents.extractors.docx_extractor import DOCXExtractor
from backend.app.documents.text_cleaner import TextCleaner
from backend.app.documents.exceptions import UnsupportedFormatException, EmptyDocumentException

class DocumentNormalizer:
    @staticmethod
    def normalize(file_bytes: bytes, filename: str) -> str:
        if filename.lower().endswith(".pdf"):
            raw_text = PDFExtractor.extract(file_bytes)
        elif filename.lower().endswith(".docx"):
            raw_text = DOCXExtractor.extract(file_bytes)
        else:
            raise UnsupportedFormatException(f"Format not supported for file: {filename}")
            
        clean_text = TextCleaner.clean(raw_text)
        if not clean_text:
            raise EmptyDocumentException("The document contains no readable text.")
            
        return clean_text
