"""
Backend monitoring utilities for query performance and dataset size warnings
Task T3: Add backend monitoring for query performance and dataset size warnings
"""
import logging
import time
from functools import wraps
from flask import request

logger = logging.getLogger(__name__)

# Configuration thresholds
QUERY_TIME_WARNING_THRESHOLD = 1.0  # seconds
QUERY_TIME_CRITICAL_THRESHOLD = 3.0  # seconds
DATASET_SIZE_WARNING_THRESHOLD = 1000  # items
DATASET_SIZE_CRITICAL_THRESHOLD = 5000  # items


def monitor_query_performance(func):
    """
    Decorator to monitor query execution time and log warnings/errors
    """
    @wraps(func)
    def wrapper(*args, **kwargs):
        start_time = time.time()
        
        result = func(*args, **kwargs)
        
        execution_time = time.time() - start_time
        
        # Log performance metrics
        if execution_time >= QUERY_TIME_CRITICAL_THRESHOLD:
            logger.error(
                f"CRITICAL: Query execution time {execution_time:.2f}s "
                f"for {request.path} exceeds critical threshold {QUERY_TIME_CRITICAL_THRESHOLD}s"
            )
        elif execution_time >= QUERY_TIME_WARNING_THRESHOLD:
            logger.warning(
                f"WARNING: Query execution time {execution_time:.2f}s "
                f"for {request.path} exceeds warning threshold {QUERY_TIME_WARNING_THRESHOLD}s"
            )
        else:
            logger.info(
                f"Query execution time {execution_time:.2f}s for {request.path}"
            )
        
        return result
    
    return wrapper


def check_dataset_size(func):
    """
    Decorator to monitor dataset size and log warnings
    """
    @wraps(func)
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        
        # Check response size
        if hasattr(result, 'json') and result.json:
            data = result.json
            if isinstance(data, dict) and 'items' in data:
                item_count = len(data['items'])
                
                if item_count >= DATASET_SIZE_CRITICAL_THRESHOLD:
                    logger.error(
                        f"CRITICAL: Dataset size {item_count} items "
                        f"exceeds critical threshold {DATASET_SIZE_CRITICAL_THRESHOLD}. "
                        f"Consider implementing pagination or filtering."
                    )
                elif item_count >= DATASET_SIZE_WARNING_THRESHOLD:
                    logger.warning(
                        f"WARNING: Dataset size {item_count} items "
                        f"exceeds warning threshold {DATASET_SIZE_WARNING_THRESHOLD}. "
                        f"Monitor performance closely."
                    )
                else:
                    logger.info(f"Dataset size {item_count} items within acceptable range")
        
        return result
    
    return wrapper


def detect_nplus1_queries():
    """
    Enable N+1 query detection in SQLAlchemy
    Should be called during app initialization
    """
    import sqlalchemy.event
    from sqlalchemy.engine import Engine
    
    query_count = {'count': 0}
    
    @sqlalchemy.event.listens_for(Engine, "before_cursor_execute")
    def before_cursor_execute(conn, cursor, statement, parameters, context, executemany):
        query_count['count'] += 1
        
        if query_count['count'] > 10:  # Threshold for N+1 detection
            logger.warning(
                f"Potential N+1 query detected: {query_count['count']} queries executed. "
                f"Consider using eager loading (joinedload/subqueryload)."
            )
    
    logger.info("N+1 query detection enabled")
