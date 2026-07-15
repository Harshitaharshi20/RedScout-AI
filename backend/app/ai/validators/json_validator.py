import json
from typing import Dict, Any, List
from backend.app.ai.types.ai_types import ValidationResult

class JSONValidator:
    @staticmethod
    def validate(raw_json_str: str, required_keys: List[str]) -> ValidationResult:
        try:
            data = json.loads(raw_json_str)
        except json.JSONDecodeError as e:
            return ValidationResult(is_valid=False, errors=[f"Invalid JSON format: {str(e)}"])

        if not isinstance(data, dict):
            return ValidationResult(is_valid=False, errors=["JSON root must be an object (dict)"])

        errors = []
        for key in required_keys:
            if key not in data:
                errors.append(f"Missing required key: {key}")

        if errors:
            return ValidationResult(is_valid=False, errors=errors)

        return ValidationResult(is_valid=True, data=data)
