class DocumentExtractionException(Exception):
    pass

class UnsupportedFormatException(DocumentExtractionException):
    pass

class EmptyDocumentException(DocumentExtractionException):
    pass
