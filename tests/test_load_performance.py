"""
Load Testing Suite
Task T7: Add load testing suite with datasets of 100, 500, 1000, 5000 items
"""
import pytest
import time
import json
from backend.app import create_app
from backend.db import db
from backend.models.item import Item
from datetime import datetime, timedelta
import random
import string


class TestLoadPerformance:
    """Load testing for unpaginated endpoint with various dataset sizes"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup test application and database"""
        self.app = create_app({'DATABASE_URI': 'sqlite:///:memory:'})
        self.client = self.app.test_client()
        
        with self.app.app_context():
            db.create_all()
            yield
            db.session.remove()
            db.drop_all()
    
    def generate_items(self, count):
        """Generate test items"""
        items = []
        base_time = datetime.utcnow()
        
        for i in range(count):
            item = Item(
                id=f'item-{i:06d}',
                name=f'Test Item {i} - {"".join(random.choices(string.ascii_letters, k=10))}',
                created_at=base_time - timedelta(minutes=i),
                description=f'Description for item {i}',
                status=random.choice(['active', 'inactive', 'pending'])
            )
            items.append(item)
        
        return items
    
    def measure_endpoint_performance(self, item_count):
        """
        Measure endpoint performance for given item count
        Returns: (response_time, response_data, status_code)
        """
        with self.app.app_context():
            # Generate and insert items
            items = self.generate_items(item_count)
            db.session.bulk_save_objects(items)
            db.session.commit()
        
        # Measure request performance
        start_time = time.time()
        response = self.client.get('/api/items')
        end_time = time.time()
        
        response_time = end_time - start_time
        
        return response_time, response.get_json(), response.status_code
    
    def test_load_100_items(self):
        """T7: Test with 100 items dataset"""
        response_time, data, status = self.measure_endpoint_performance(100)
        
        assert status == 200
        assert 'items' in data
        assert len(data['items']) == 100
        assert response_time < 1.0, f"Response time {response_time:.2f}s exceeds 1s threshold"
        
        print(f"\n✓ 100 items: {response_time:.3f}s, {len(data['items'])} items returned")
    
    def test_load_500_items(self):
        """T7: Test with 500 items dataset"""
        response_time, data, status = self.measure_endpoint_performance(500)
        
        assert status == 200
        assert 'items' in data
        assert len(data['items']) == 500
        assert response_time < 2.0, f"Response time {response_time:.2f}s exceeds 2s threshold"
        
        print(f"\n✓ 500 items: {response_time:.3f}s, {len(data['items'])} items returned")
    
    def test_load_1000_items(self):
        """T7: Test with 1000 items dataset"""
        response_time, data, status = self.measure_endpoint_performance(1000)
        
        assert status == 200
        assert 'items' in data
        assert len(data['items']) == 1000
        assert response_time < 3.0, f"Response time {response_time:.2f}s exceeds 3s threshold"
        
        print(f"\n✓ 1000 items: {response_time:.3f}s, {len(data['items'])} items returned")
    
    def test_load_5000_items(self):
        """T7: Test with 5000 items dataset"""
        response_time, data, status = self.measure_endpoint_performance(5000)
        
        assert status == 200
        assert 'items' in data
        assert len(data['items']) == 5000
        assert response_time < 5.0, f"Response time {response_time:.2f}s exceeds 5s threshold"
        
        print(f"\n✓ 5000 items: {response_time:.3f}s, {len(data['items'])} items returned")
    
    def test_response_format_compliance(self):
        """Verify API contract compliance"""
        with self.app.app_context():
            items = self.generate_items(10)
            db.session.bulk_save_objects(items)
            db.session.commit()
        
        response = self.client.get('/api/items')
        data = response.get_json()
        
        # Verify API contract: {"items": [{"id": "string", "name": "string", ...}]}
        assert 'items' in data
        assert isinstance(data['items'], list)
        
        if data['items']:
            item = data['items'][0]
            assert 'id' in item
            assert 'name' in item
            assert isinstance(item['id'], str)
            assert isinstance(item['name'], str)
    
    def test_single_request_loads_all(self):
        """AC-2: Verify all items load in single request"""
        item_count = 250
        
        with self.app.app_context():
            items = self.generate_items(item_count)
            db.session.bulk_save_objects(items)
            db.session.commit()
        
        # Single request should return all items
        response = self.client.get('/api/items')
        data = response.get_json()
        
        assert len(data['items']) == item_count
        print(f"\n✓ Single request returned all {item_count} items (AC-2)")
    
    def test_no_pagination_parameters(self):
        """AC-2: Verify endpoint accepts no pagination parameters"""
        with self.app.app_context():
            items = self.generate_items(50)
            db.session.bulk_save_objects(items)
            db.session.commit()
        
        # Request with no parameters
        response = self.client.get('/api/items')
        assert response.status_code == 200
        
        # Old pagination parameters should be ignored/not affect response
        response_with_params = self.client.get('/api/items?page=2&per_page=10')
        data = response_with_params.get_json()
        
        # Should still return all items, pagination params ignored
        assert len(data['items']) == 50
        print(f"\n✓ Pagination parameters removed - returns all items regardless")


if __name__ == '__main__':
    pytest.main([__file__, '-v', '-s'])
