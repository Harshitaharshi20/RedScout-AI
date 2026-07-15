from abc import ABC, abstractmethod
from backend.app.ai.types.ai_types import PromptMetadata, PromptRequest

class BasePrompt(ABC):
    @property
    @abstractmethod
    def metadata(self) -> PromptMetadata:
        pass

    @abstractmethod
    def build(self, **kwargs) -> PromptRequest:
        pass
