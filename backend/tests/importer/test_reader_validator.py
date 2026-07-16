import os
import json
import tempfile
import pytest
from backend.app.importer.reader import read_jsonl
from backend.app.importer.validator import DatasetValidator

# --- Fixtures ---

@pytest.fixture
def temp_jsonl_file():
    fd, path = tempfile.mkstemp(suffix=".jsonl")
    os.close(fd)
    yield path
    os.remove(path)

@pytest.fixture
def mock_schema():
    return {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "type": "object",
        "properties": {
            "candidate_id": {"type": "string"},
            "profile": {"type": "object"}
        },
        "required": ["candidate_id", "profile"]
    }

@pytest.fixture
def temp_schema_file(mock_schema):
    fd, path = tempfile.mkstemp(suffix=".json")
    with os.fdopen(fd, 'w', encoding='utf-8') as f:
        json.dump(mock_schema, f)
    yield path
    os.remove(path)

# --- Reader Tests ---

def test_reader_valid_json(temp_jsonl_file):
    with open(temp_jsonl_file, "w") as f:
        f.write('{"candidate_id": "123"}\n')
        f.write('{"candidate_id": "456"}\n')

    records = list(read_jsonl(temp_jsonl_file))
    assert len(records) == 2
    assert records[0]["candidate_id"] == "123"
    assert records[0]["_line_number"] == 1
    assert records[1]["candidate_id"] == "456"
    assert records[1]["_line_number"] == 2

def test_reader_malformed_json(temp_jsonl_file):
    with open(temp_jsonl_file, "w") as f:
        f.write('{"candidate_id": "123"}\n')
        f.write('{malformed_json\n')
        f.write('{"candidate_id": "789"}\n')

    records = list(read_jsonl(temp_jsonl_file))
    assert len(records) == 2
    assert records[0]["candidate_id"] == "123"
    assert records[1]["candidate_id"] == "789"
    assert records[1]["_line_number"] == 3

def test_reader_blank_lines(temp_jsonl_file):
    with open(temp_jsonl_file, "w") as f:
        f.write('\n')
        f.write('{"candidate_id": "123"}\n')
        f.write('   \n')

    records = list(read_jsonl(temp_jsonl_file))
    assert len(records) == 1
    assert records[0]["candidate_id"] == "123"
    assert records[0]["_line_number"] == 2

def test_reader_utf8(temp_jsonl_file):
    with open(temp_jsonl_file, "w", encoding='utf-8') as f:
        f.write('{"candidate_id": "123", "name": "José"}\n')

    records = list(read_jsonl(temp_jsonl_file))
    assert len(records) == 1
    assert records[0]["name"] == "José"

# --- Validator Tests ---

def test_validator_valid_record(temp_schema_file):
    validator = DatasetValidator(schema_path=temp_schema_file)
    record = {"candidate_id": "123", "profile": {}, "_line_number": 1}
    is_valid, err = validator.validate_record(record)
    assert is_valid is True

def test_validator_missing_fields(temp_schema_file):
    validator = DatasetValidator(schema_path=temp_schema_file)
    record = {"profile": {}}  # Missing candidate_id
    is_valid, err = validator.validate_record(record)
    assert is_valid is False
    assert "candidate_id" in err.lower()

def test_validator_fallback_mode():
    # Provide a non-existent path to trigger fallback
    validator = DatasetValidator(schema_path="/does/not/exist.json")
    assert validator.fallback is True
    
    is_valid, err = validator.validate_record({"candidate_id": "123", "profile": {}})
    assert is_valid is True
    
    is_valid, err = validator.validate_record({"candidate_id": "123"})
    assert is_valid is False
    assert "profile" in err.lower()
