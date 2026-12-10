"""
Flask application factory
"""
from flask import Flask
from backend.db import db
from backend.api.items import items_bp
from backend.monitoring import detect_nplus1_queries
import logging


def create_app(config=None):
    """Create and configure Flask application"""
    app = Flask(__name__)
    
    # Configuration
    app.config['SQLALCHEMY_DATABASE_URI'] = config.get('DATABASE_URI', 'sqlite:///items.db') if config else 'sqlite:///items.db'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['SQLALCHEMY_ECHO'] = False
    
    # Initialize extensions
    db.init_app(app)
    
    # Register blueprints
    app.register_blueprint(items_bp)
    
    # Setup monitoring
    with app.app_context():
        detect_nplus1_queries()
    
    # Configure logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    
    return app
