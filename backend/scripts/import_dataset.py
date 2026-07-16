import argparse
import sys
import uuid
import logging
import os
import json
import asyncio

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("importer_script")

# Add workspace root to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))

from backend.app.importer.config import ImporterConfig
from backend.app.importer.logger import ImportLogger
from backend.app.importer.reader import read_jsonl
from backend.app.importer.validator import DatasetValidator
from backend.app.importer.transformer import CandidateTransformer
from backend.app.importer.synthetic_resume import SyntheticResumeGenerator
from backend.app.importer.duplicate_detector import DuplicateDetector
from backend.app.importer.db_writer import DatabaseWriter
from backend.app.importer.vector_writer import VectorWriter
from backend.app.database.session import AsyncSessionLocal

def parse_args():
    parser = argparse.ArgumentParser(description="RedScout AI Dataset Importer")
    
    parser.add_argument("--dataset", type=str, required=True, help="Path to candidates.jsonl")
    parser.add_argument("--validate-only", action="store_true", help="Only read and validate")
    parser.add_argument("--transform-only", action="store_true", help="Validate, transform, and generate resumes without DB writes")
    parser.add_argument("--import-db", action="store_true", help="Validate, transform, check duplicates, and insert into DB")
    
    parser.add_argument("--organization-id", type=str, help="Target Organization UUID")
    parser.add_argument("--source-name", type=str, default="redrob_dataset", help="Name of the dataset source")
    parser.add_argument("--batch-size", type=int, default=500, help="Number of records per batch")
    parser.add_argument("--dry-run", action="store_true", help="Execute everything but rollback before commit")
    parser.add_argument("--limit", type=int, default=None, help="Max number of candidates to process")
    parser.add_argument("--resume-from-line", type=int, default=0, help="Line number to resume from")
    
    parser.add_argument("--generate-embeddings", action="store_true", default=True, help="Generate AI embeddings")
    parser.add_argument("--skip-embeddings", dest="generate_embeddings", action="store_false", help="Skip embedding generation and FAISS insertion")
    parser.add_argument("--no-generate-embeddings", dest="generate_embeddings", action="store_false")
    
    parser.add_argument("--update-faiss", action="store_true", default=True, help="Insert vectors into FAISS")
    parser.add_argument("--no-update-faiss", dest="update_faiss", action="store_false")
    
    parser.add_argument("--skip-duplicates", action="store_true", default=True, help="Skip already imported candidates")
    parser.add_argument("--no-skip-duplicates", dest="skip_duplicates", action="store_false")
    
    return parser.parse_args()

async def main_async(args):
    is_dry_run_mode = args.validate_only or args.transform_only
    
    if not is_dry_run_mode and not args.organization_id:
        logger.error("--organization-id is required unless running with --validate-only or --transform-only")
        sys.exit(1)
        
    try:
        org_id = uuid.UUID(args.organization_id) if args.organization_id else uuid.uuid4()
        config = ImporterConfig(
            organization_id=org_id,
            source_name=args.source_name,
            batch_size=args.batch_size,
            generate_embeddings=args.generate_embeddings,
            update_faiss=args.update_faiss,
            skip_duplicates=args.skip_duplicates,
            dry_run=args.dry_run,
            resume_from_line=args.resume_from_line,
            limit=args.limit
        )
        if not is_dry_run_mode:
            logger.info("Importer framework initialized successfully.")
            logger.info(f"Configuration loaded: {config.model_dump_json(indent=2)}")
    except Exception as e:
        logger.error(f"Failed to initialize configuration: {e}")
        sys.exit(1)

    import_logger = ImportLogger()
    validator = DatasetValidator()
    transformer = CandidateTransformer(source_name=config.source_name)
    resume_gen = SyntheticResumeGenerator()
    
    logger.info(f"Starting import pipeline for {args.dataset}")
    import_logger.start_batch()
    
    records_yielded = 0
    valid_records = 0
    invalid_records = 0
    transformed_records = 0
    
    async with AsyncSessionLocal() as session:
        duplicate_detector = DuplicateDetector(session)
        db_writer = DatabaseWriter(session, config.organization_id)
        
        batch_candidates = [] # List of tuples (ImportCandidate, synthetic_md)
        batch_source_ids = []
        
        try:
            for record in read_jsonl(args.dataset):
                if args.resume_from_line and records_yielded < args.resume_from_line:
                    records_yielded += 1
                    continue
                    
                if config.limit and valid_records + invalid_records >= config.limit:
                    break
                    
                line_num = record.pop("_line_number", 0)
                candidate_id = record.get("candidate_id", "UNKNOWN")
                
                is_valid, error_msg = validator.validate_record(record)
                if not is_valid:
                    import_logger.log_failure("invalid", record_id=candidate_id)
                    logger.debug(f"Line {line_num} - Validation failed: {error_msg}")
                    invalid_records += 1
                    continue
                    
                valid_records += 1
                import_logger.log_processed()
                
                if args.validate_only:
                    continue
                    
                try:
                    import_candidate = transformer.transform(record)
                    import_logger.log_transformation()
                    
                    resume_markdown = resume_gen.generate(import_candidate)
                    import_logger.log_resume_generation()
                    
                    transformed_records += 1
                    
                    if args.transform_only and transformed_records == 1:
                        logger.info("=== Sample Transformed Candidate ===")
                        logger.info(json.dumps(import_candidate.model_dump(), indent=2))
                        logger.info("=== Sample Synthetic Resume ===")
                        logger.info("\n" + resume_markdown)
                        logger.info("=====================================")
                    
                    source_id = import_candidate.structured_profile.get("metadata", {}).get("source_id", "UNKNOWN")
                    batch_candidates.append((import_candidate, resume_markdown))
                    batch_source_ids.append(source_id)
                    
                except Exception as e:
                    import_logger.log_failure("transformation", record_id=candidate_id)
                    logger.error(f"Line {line_num} - Transformation failed: {e}")
                    continue
                
                if args.transform_only:
                    continue
                    
                if args.import_db:
                    if len(batch_candidates) >= config.batch_size:
                        await process_batch(config, import_logger, duplicate_detector, db_writer, session, batch_candidates, batch_source_ids)
                        batch_candidates.clear()
                        batch_source_ids.clear()
                        import_logger.finish_batch()
                        import_logger.start_batch()
                        
            # Process remaining batch
            if args.import_db and batch_candidates:
                await process_batch(config, import_logger, duplicate_detector, db_writer, session, batch_candidates, batch_source_ids)
                
        except KeyboardInterrupt:
            logger.info("Interrupted by user")
        except Exception as e:
            logger.error(f"Fatal error during execution: {e}")
        finally:
            import_logger.finish_batch()
            import_logger.print_summary()
            logger.info("Phase 11 execution complete")

async def process_batch(config, import_logger, duplicate_detector, db_writer, session, batch_candidates, batch_source_ids):
    # Duplicate Detection
    if config.skip_duplicates:
        existing_ids = await duplicate_detector.get_existing_source_ids(
            config.organization_id, config.source_name, batch_source_ids
        )
        for e_id in existing_ids:
            import_logger.log_failure("duplicate", record_id=e_id)
            
        candidates_to_insert = []
        for cand, md in batch_candidates:
            sid = cand.structured_profile.get("metadata", {}).get("source_id")
            if sid not in existing_ids:
                candidates_to_insert.append((cand, md))
    else:
        candidates_to_insert = batch_candidates
        
    if not candidates_to_insert:
        return
        
    # Database Writer
    inserted_ids = []
    inserted_profiles = []
    try:
        inserted_ids = await db_writer.insert_batch(candidates_to_insert, dry_run=config.dry_run)
        # Collect profiles for embedding generation
        for cand, md in candidates_to_insert:
            inserted_profiles.append(cand.structured_profile)
        # Update metrics for DB write success
        for _ in inserted_ids:
            import_logger.log_db_success()
    except Exception as e:
        logger.error(f"Batch DB insertion failed: {e}")
        for cand, md in candidates_to_insert:
            sid = cand.structured_profile.get("metadata", {}).get("source_id")
            import_logger.log_failure("db", record_id=sid)
        return  # Cannot generate embeddings if DB insert failed

    # Vector Writer — Embedding Generation + FAISS Insertion
    if config.generate_embeddings and inserted_ids and not config.dry_run:
        try:
            vector_writer = VectorWriter(session)
            vec_result = await vector_writer.process_batch(inserted_ids, inserted_profiles)

            # Log embedding metrics
            for _ in range(vec_result.embedding_failures):
                import_logger.log_failure("embedding")
            for _ in range(vec_result.faiss_failures):
                import_logger.log_failure("faiss")

        except Exception as e:
            logger.error(f"Vector pipeline failed (candidates preserved): {e}")
            for cid in inserted_ids:
                import_logger.log_failure("embedding", record_id=str(cid))

def main():
    args = parse_args()
    asyncio.run(main_async(args))

if __name__ == "__main__":
    main()
