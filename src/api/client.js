/**
 * API Client for pagination endpoints
 * Tasks: T1, T16
 */

const API_BASE_URL = window.location.origin.includes('localhost') 
  ? 'http://localhost:3001' 
  : '/api';

const REQUEST_TIMEOUT = 10000; // 10 seconds

/**
 * Fetch items with pagination
 * @param {number} offset - 0-based offset
 * @param {number} limit - number of items to fetch
 * @returns {Promise<{items: Array, totalCount: number, offset: number, limit: number, hasMore: boolean}>}
 */
export async function fetchListItems(offset = 0, limit = 20) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/list-items?offset=${offset}&limit=${limit}`,
      {
        headers: {
          'Authorization': 'Bearer mock-token', // In production, use real auth token
          'Content-Type': 'application/json'
        },
        signal: controller.signal
      }
    );
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      if (response.status === 429) {
        throw new Error('RATE_LIMIT_EXCEEDED');
      }
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return data;
    
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error.name === 'AbortError') {
      throw new Error('REQUEST_TIMEOUT');
    }
    throw error;
  }
}

/**
 * Mock API for development/demo without backend
 */
export function createMockAPI() {
  const TOTAL_ITEMS = 150;
  const mockItems = Array.from({ length: TOTAL_ITEMS }, (_, i) => ({
    id: i + 1,
    title: `Item ${i + 1}`,
    description: `Description for item ${i + 1}`,
    createdAt: new Date(Date.now() - Math.random() * 10000000000).toISOString()
  }));
  
  return {
    async fetchListItems(offset = 0, limit = 20) {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const startIndex = offset;
      const endIndex = offset + limit;
      const paginatedItems = mockItems.slice(startIndex, endIndex);
      
      return {
        items: paginatedItems,
        totalCount: mockItems.length,
        offset: offset,
        limit: limit,
        hasMore: endIndex < mockItems.length
      };
    }
  };
}
