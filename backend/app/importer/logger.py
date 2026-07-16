import logging
import time
import psutil
import os
from typing import Optional
from backend.app.importer.types import BatchStatistics, ImportStatistics

logger = logging.getLogger("importer")

class ImportLogger:
    def __init__(self):
        self.stats = ImportStatistics()
        self.current_batch: Optional[BatchStatistics] = None
        self._start_time = time.time()
        self._batch_start_time = 0.0
        self._batch_number = 0

    def start_batch(self):
        self._batch_number += 1
        self.current_batch = BatchStatistics(batch_number=self._batch_number)
        self._batch_start_time = time.time()
        logger.info(f"Starting batch {self._batch_number}...")

    def finish_batch(self):
        if not self.current_batch:
            return
        
        self.current_batch.batch_time_sec = time.time() - self._batch_start_time
        logger.info(
            f"Finished batch {self.current_batch.batch_number}: "
            f"Processed={self.current_batch.processed}, "
            f"Success={self.current_batch.success}, "
            f"Duplicates={self.current_batch.duplicates}, "
            f"Errors={self.current_batch.errors}, "
            f"Time={self.current_batch.batch_time_sec:.2f}s"
        )
        self.current_batch = None

    def log_processed(self):
        self.stats.total_processed += 1
        if self.current_batch:
            self.current_batch.processed += 1

    def log_db_success(self):
        self.stats.total_imported += 1
        if self.current_batch:
            self.current_batch.success += 1

    def log_transformation(self):
        self.stats.total_transformed += 1
        if self.current_batch:
            self.current_batch.transformed += 1

    def log_resume_generation(self):
        self.stats.total_resumes_generated += 1
        if self.current_batch:
            self.current_batch.resumes_generated += 1

    def log_failure(self, error_type: str, record_id: Optional[str] = None):
        self.stats.total_processed += 1
        if error_type == "duplicate":
            self.stats.skipped_duplicate += 1
            if self.current_batch:
                self.current_batch.duplicates += 1
        elif error_type == "invalid":
            self.stats.skipped_invalid += 1
            if self.current_batch:
                self.current_batch.errors += 1
        elif error_type == "transformation":
            self.stats.failed_transformation += 1
            if self.current_batch:
                self.current_batch.errors += 1
        elif error_type == "db":
            self.stats.failed_db += 1
            if self.current_batch:
                self.current_batch.errors += 1
        elif error_type == "embedding":
            self.stats.failed_embedding += 1
            if self.current_batch:
                self.current_batch.errors += 1
        elif error_type == "faiss":
            self.stats.failed_faiss += 1
            if self.current_batch:
                self.current_batch.errors += 1

        if self.current_batch:
            self.current_batch.processed += 1
            
        logger.warning(f"Failed record {record_id} due to {error_type}")

    def _get_memory_usage(self) -> float:
        process = psutil.Process(os.getpid())
        return process.memory_info().rss / (1024 * 1024)

    def print_summary(self):
        self.stats.duration_seconds = time.time() - self._start_time
        self.stats.memory_usage_mb = self._get_memory_usage()
        
        logger.info("=== Import Summary ===")
        logger.info(f"Total Processed: {self.stats.total_processed}")
        logger.info(f"Total Imported: {self.stats.total_imported}")
        logger.info(f"Skipped Duplicates: {self.stats.skipped_duplicate}")
        logger.info(f"Skipped Invalid: {self.stats.skipped_invalid}")
        logger.info(f"Failed Transformation: {self.stats.failed_transformation}")
        logger.info(f"Total Transformed: {self.stats.total_transformed}")
        logger.info(f"Resumes Generated: {self.stats.total_resumes_generated}")
        logger.info(f"Failed DB: {self.stats.failed_db}")
        logger.info(f"Failed Embedding: {self.stats.failed_embedding}")
        logger.info(f"Failed FAISS: {self.stats.failed_faiss}")
        logger.info(f"Total Duration: {self.stats.duration_seconds:.2f}s")
        logger.info(f"Peak Memory Usage: {self.stats.memory_usage_mb:.2f}MB")
        logger.info("======================")
