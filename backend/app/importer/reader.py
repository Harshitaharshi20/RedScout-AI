import json
import logging
from typing import Generator, Dict, Any

logger = logging.getLogger("importer")

def read_jsonl(path: str) -> Generator[Dict[str, Any], None, None]:
    """
    Streams a JSONL file line-by-line using generators to maintain a constant memory footprint.
    Skips blank lines and logs malformed JSON without crashing.
    """
    try:
        with open(path, 'r', encoding='utf-8') as f:
            for line_num, line in enumerate(f, start=1):
                line = line.strip()
                if not line:
                    continue
                try:
                    record = json.loads(line)
                    # Inject line number for internal tracking
                    record["_line_number"] = line_num
                    yield record
                except json.JSONDecodeError as e:
                    logger.error(f"Malformed JSON at line {line_num}: {e}")
                    # Safely continue reading
    except PermissionError as e:
        logger.error(f"Permission denied reading dataset {path}: {e}")
        raise
    except FileNotFoundError as e:
        logger.error(f"Dataset file not found {path}: {e}")
        raise
    except Exception as e:
        logger.error(f"Failed to read file {path}: {e}")
        raise
