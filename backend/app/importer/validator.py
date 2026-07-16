import json
import os
import logging
from typing import Dict, Any, Tuple
from jsonschema import validate, ValidationError, SchemaError

logger = logging.getLogger("importer")

class DatasetValidator:
    """
    Validates candidates against candidate_schema.json dynamically.
    Falls back to basic required field checking if the schema file is missing.
    """
    def __init__(self, schema_path: str = None):
        self.schema = None
        self.fallback = False
        if not schema_path:
            # Default to the data directory in the project root
            schema_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../data/candidate_schema.json"))
        
        try:
            with open(schema_path, 'r', encoding='utf-8') as f:
                self.schema = json.load(f)
        except (FileNotFoundError, json.JSONDecodeError, PermissionError) as e:
            logger.warning(f"Failed to load schema from {schema_path}, falling back to manual validation. Error: {e}")
            self.fallback = True

    def validate_record(self, record: Dict[str, Any]) -> Tuple[bool, str]:
        if self.schema and not self.fallback:
            try:
                # Remove internal tracking fields before validating against strict schema
                to_validate = {k: v for k, v in record.items() if not k.startswith("_")}
                validate(instance=to_validate, schema=self.schema)
                return True, ""
            except ValidationError as e:
                # E.g. "'profile' is a required property"
                return False, e.message
            except SchemaError as e:
                logger.error(f"Invalid JSON schema configuration: {e}")
                self.fallback = True

        # Fallback manual validation (e.g. required fields, types)
        candidate_id = record.get("candidate_id")
        if not candidate_id or not isinstance(candidate_id, str):
            return False, "'candidate_id' is missing or not a string"
            
        profile = record.get("profile")
        if profile is None or not isinstance(profile, dict):
            return False, "'profile' is missing or not an object"
            
        if "skills" in record and not isinstance(record["skills"], list):
            return False, "'skills' must be an array"
            
        if "career_history" in record and not isinstance(record["career_history"], list):
            return False, "'career_history' must be an array"
            
        if "education" in record and not isinstance(record["education"], list):
            return False, "'education' must be an array"
        
        return True, ""
