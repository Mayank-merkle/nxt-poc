/**
 * Backend API Server for Pagination
 * Tasks: T1, T2
 * Criteria: AC-2, AC-3, AC-10
 */

const express = require('express');
const rateLimit = require('express-rate-limit');
const app = express();

// Mock data - In production, this would come from a database
const TOTAL_ITEMS = 150;
const mockItems = Array.from({ length: TOTAL_ITEMS }, (_, i) => ({
  id: i + 1,
  title: `Item ${i + 1}`,
  description: `Description for item ${i + 1}`,
  createdAt: new Date(Date.now() - Math.random() * 10000000000).toISOString()
}));

// Mock authentication middleware
function authenticate(req, res, next) {
  // In production, verify JWT token or session
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Mock user context
  req.user = { id: 'user-123', name: 'Test User' };
  next();
}

// Rate limiting: max 10 requests per minute per session (T2)
const paginationLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // max 10 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Use session ID or user ID in production
    return req.user?.id || req.ip;
  },
  handler: (req, res) => {
    res.status(429).json({
      error: 'Too many requests',
      message: 'Rate limit exceeded. Maximum 10 requests per minute.'
    });
  }
});

// CORS middleware for development
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

app.use(express.json());

/**
 * Pagination endpoint
 * GET /api/list-items
 * Query parameters:
 *  - offset: 0-based offset (default: 0)
 *  - limit: number of items per page (default: 20)
 * 
 * Response:
 *  - items: array of item objects
 *  - totalCount: total number of items available to user
 *  - offset: current offset
 *  - limit: items per page
 */
app.get('/api/list-items', authenticate, paginationLimiter, (req, res) => {
  try {
    const offset = parseInt(req.query.offset) || 0;
    const limit = parseInt(req.query.limit) || 20;
    
    // Validate parameters
    if (offset < 0 || limit < 1 || limit > 100) {
      return res.status(400).json({ 
        error: 'Invalid parameters',
        message: 'Offset must be >= 0, limit must be between 1 and 100'
      });
    }
    
    // Filter items based on user authorization (mock - in production, query database with user context)
    const authorizedItems = mockItems; // All items for mock user
    
    // Paginate
    const startIndex = offset;
    const endIndex = offset + limit;
    const paginatedItems = authorizedItems.slice(startIndex, endIndex);
    
    // Simulate network delay
    setTimeout(() => {
      res.json({
        items: paginatedItems,
        totalCount: authorizedItems.length,
        offset: offset,
        limit: limit,
        hasMore: endIndex < authorizedItems.length
      });
    }, 300); // 300ms delay
    
  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 3001;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
