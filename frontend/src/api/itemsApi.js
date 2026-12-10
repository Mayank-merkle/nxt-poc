/**
 * Items API client
 * Task T5: Update frontend data fetching to call unpaginated endpoint
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

/**
 * Fetch all items without pagination (AC-2)
 * Single request returns all available items
 * 
 * @returns {Promise<{items: Array}>} Response matching API contract
 */
export const fetchAllItems = async () => {
  try {
    // T5: Call unpaginated endpoint - no pagination parameters (AC-2)
    const response = await fetch(`${API_BASE_URL}/api/items`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // API contract: {"items": [{"id": "string", "name": "string", ...}]}
    const data = await response.json();
    
    if (!data.items || !Array.isArray(data.items)) {
      throw new Error('Invalid response format: expected items array');
    }

    return data;
  } catch (error) {
    console.error('Error fetching items:', error);
    throw error;
  }
};

/**
 * Legacy pagination endpoint removed - no longer available
 * All items now loaded in single request
 */
