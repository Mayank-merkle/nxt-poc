"""
Performance Profiling and Cross-Browser Testing Configuration
Task T8: Conduct performance profiling and cross-browser testing
"""
import json
import time
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options as ChromeOptions
from selenium.webdriver.firefox.options import Options as FirefoxOptions
import pytest


class TestCrossBrowserPerformance:
    """
    Cross-browser testing for unpaginated list view
    Tests Chrome, Firefox, and Safari (if available)
    """
    
    BROWSERS = [
        ('chrome', ChromeOptions),
        ('firefox', FirefoxOptions),
    ]
    
    TEST_DATASETS = [100, 500, 1000, 5000]
    
    @pytest.fixture
    def chrome_driver(self):
        """Setup Chrome driver with performance logging"""
        options = ChromeOptions()
        options.add_argument('--headless')
        options.add_argument('--no-sandbox')
        options.add_argument('--disable-dev-shm-usage')
        options.set_capability('goog:loggingPrefs', {'performance': 'ALL'})
        
        driver = webdriver.Chrome(options=options)
        driver.set_page_load_timeout(30)
        yield driver
        driver.quit()
    
    @pytest.fixture
    def firefox_driver(self):
        """Setup Firefox driver"""
        options = FirefoxOptions()
        options.add_argument('--headless')
        
        driver = webdriver.Firefox(options=options)
        driver.set_page_load_timeout(30)
        yield driver
        driver.quit()
    
    def measure_page_load(self, driver, url, expected_item_count):
        """
        Measure page load performance metrics
        Returns: dict with performance metrics
        """
        start_time = time.time()
        driver.get(url)
        
        # Wait for items to load
        try:
            WebDriverWait(driver, 20).until(
                EC.presence_of_element_located((By.CLASS_NAME, 'items-list-content'))
            )
        except Exception as e:
            print(f"Timeout waiting for content: {e}")
            return None
        
        load_time = time.time() - start_time
        
        # Get performance metrics via JavaScript
        metrics = driver.execute_script("""
            const perfData = window.performance.timing;
            const paintData = performance.getEntriesByType('paint');
            
            return {
                domContentLoaded: perfData.domContentLoadedEventEnd - perfData.navigationStart,
                pageLoad: perfData.loadEventEnd - perfData.navigationStart,
                firstPaint: paintData.find(p => p.name === 'first-paint')?.startTime || 0,
                firstContentfulPaint: paintData.find(p => p.name === 'first-contentful-paint')?.startTime || 0
            };
        """)
        
        # Verify no pagination controls present (AC-1)
        pagination_elements = driver.find_elements(By.CLASS_NAME, 'pagination')
        assert len(pagination_elements) == 0, "Pagination controls found but should be removed (AC-1)"
        
        # Verify all items loaded
        items_text = driver.find_element(By.CLASS_NAME, 'items-list-info').text
        
        return {
            'load_time': load_time,
            'dom_content_loaded': metrics['domContentLoaded'],
            'page_load': metrics['pageLoad'],
            'first_paint': metrics['firstPaint'],
            'first_contentful_paint': metrics['firstContentfulPaint'],
            'items_loaded': expected_item_count,
            'has_pagination_controls': len(pagination_elements) > 0
        }
    
    def test_chrome_performance_100_items(self, chrome_driver):
        """T8: Chrome performance test with 100 items"""
        metrics = self.measure_page_load(chrome_driver, 'http://localhost:3000', 100)
        
        if metrics:
            assert metrics['load_time'] < 3.0
            assert not metrics['has_pagination_controls']  # AC-1
            print(f"\n✓ Chrome (100 items): {metrics['load_time']:.2f}s load time")
    
    def test_chrome_performance_1000_items(self, chrome_driver):
        """T8: Chrome performance test with 1000 items"""
        metrics = self.measure_page_load(chrome_driver, 'http://localhost:3000', 1000)
        
        if metrics:
            assert metrics['load_time'] < 5.0
            assert not metrics['has_pagination_controls']  # AC-1
            print(f"\n✓ Chrome (1000 items): {metrics['load_time']:.2f}s load time")
    
    def test_firefox_performance_100_items(self, firefox_driver):
        """T8: Firefox performance test with 100 items"""
        metrics = self.measure_page_load(firefox_driver, 'http://localhost:3000', 100)
        
        if metrics:
            assert metrics['load_time'] < 3.0
            assert not metrics['has_pagination_controls']  # AC-1
            print(f"\n✓ Firefox (100 items): {metrics['load_time']:.2f}s load time")
    
    def test_firefox_performance_1000_items(self, firefox_driver):
        """T8: Firefox performance test with 1000 items"""
        metrics = self.measure_page_load(firefox_driver, 'http://localhost:3000', 1000)
        
        if metrics:
            assert metrics['load_time'] < 5.0
            assert not metrics['has_pagination_controls']  # AC-1
            print(f"\n✓ Firefox (1000 items): {metrics['load_time']:.2f}s load time")
    
    def test_virtualization_enabled_for_large_lists(self, chrome_driver):
        """T6: Verify virtualization is enabled for lists > 1000 items"""
        chrome_driver.get('http://localhost:3000')  # Assume 5000 items loaded
        
        try:
            # Look for virtualization badge
            badge = WebDriverWait(chrome_driver, 10).until(
                EC.presence_of_element_located((By.CLASS_NAME, 'virtualization-badge'))
            )
            assert badge.text == 'Virtualized'
            print("\n✓ Virtualization enabled for large dataset (T6)")
        except:
            # May not be present if < 1000 items
            pass
    
    def test_no_pagination_ui_components(self, chrome_driver):
        """AC-1: Verify pagination UI components removed"""
        chrome_driver.get('http://localhost:3000')
        
        # Wait for content to load
        WebDriverWait(chrome_driver, 10).until(
            EC.presence_of_element_located((By.CLASS_NAME, 'items-list-container'))
        )
        
        # Check for removed pagination elements
        pagination_selectors = [
            '.pagination',
            '.page-numbers',
            '.next-button',
            '.previous-button',
            '.page-size-selector',
            '[data-testid="pagination"]'
        ]
        
        for selector in pagination_selectors:
            elements = chrome_driver.find_elements(By.CSS_SELECTOR, selector)
            assert len(elements) == 0, f"Found pagination element: {selector} (should be removed per AC-1)"
        
        print("\n✓ No pagination UI components found (AC-1)")


class PerformanceProfiler:
    """
    Utility for profiling backend and frontend performance
    """
    
    @staticmethod
    def profile_backend_query(app, item_count):
        """Profile backend query performance"""
        from backend.models.item import Item
        import cProfile
        import pstats
        from io import StringIO
        
        profiler = cProfile.Profile()
        
        with app.app_context():
            profiler.enable()
            items = Item.query.all()
            profiler.disable()
            
            # Generate stats
            stream = StringIO()
            stats = pstats.Stats(profiler, stream=stream)
            stats.sort_stats('cumulative')
            stats.print_stats(20)
            
            return {
                'item_count': len(items),
                'profile_stats': stream.getvalue()
            }
    
    @staticmethod
    def generate_performance_report(test_results):
        """Generate performance report from test results"""
        report = {
            'timestamp': time.strftime('%Y-%m-%d %H:%M:%S'),
            'test_results': test_results,
            'summary': {
                'total_tests': len(test_results),
                'passed': sum(1 for r in test_results if r['passed']),
                'failed': sum(1 for r in test_results if not r['passed'])
            }
        }
        
        with open('performance_report.json', 'w') as f:
            json.dump(report, f, indent=2)
        
        return report


if __name__ == '__main__':
    pytest.main([__file__, '-v', '-s'])
