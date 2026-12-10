"""
Item model with eager loading optimization
"""
from backend.db import db
from datetime import datetime


class Item(db.Model):
    __tablename__ = 'items'
    
    id = db.Column(db.String(255), primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    description = db.Column(db.Text)
    status = db.Column(db.String(50))
    
    # Relationship with eager loading support (T2)
    related_data = db.relationship('RelatedData', lazy='joined', backref='item')
    
    def to_dict(self):
        """Serialize item to dictionary matching API contract"""
        return {
            'id': self.id,
            'name': self.name,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'description': self.description,
            'status': self.status
        }
    
    def __repr__(self):
        return f'<Item {self.id}: {self.name}>'


class RelatedData(db.Model):
    __tablename__ = 'related_data'
    
    id = db.Column(db.Integer, primary_key=True)
    item_id = db.Column(db.String(255), db.ForeignKey('items.id'), nullable=False)
    data_field = db.Column(db.String(255))
