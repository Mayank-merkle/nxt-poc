"""
Items API endpoint - unpaginated list endpoint
Task T1: Remove pagination parameters from backend list endpoint and update response schema
"""
from flask import Blueprint, jsonify
from backend.models.item import Item
from backend.db import db
from backend.monitoring import monitor_query_performance, check_dataset_size
import logging

logger = logging.getLogger(__name__)

items_bp = Blueprint('items', __name__)


@items_bp.route('/api/items', methods=['GET'])
@monitor_query_performance
@check_dataset_size
def get_items():
    """
    Get all items without pagination.
    
    Returns:
        JSON response with all items in a flat list
        Response format: {"items": [{"id": str, "name": str, "created_at": str, ...}]}
    """
    # T2: Optimized database query with eager loading
    items = Item.query.options(
        db.joinedload(Item.related_data)  # Eager load relationships to prevent N+1
    ).order_by(Item.created_at.desc()).all()
    
    # Serialize all items
    items_data = [item.to_dict() for item in items]
    
    logger.info(f"Retrieved {len(items_data)} items without pagination")
    
    return jsonify({"items": items_data})
