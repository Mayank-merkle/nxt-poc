# Load More Pagination System

Advanced pagination system implementing both "Load More" and traditional pagination modes with full accessibility support.

## Features

### Core Functionality
- **Load More Mode** (Default): Incremental loading with "Load More" button
- **Traditional Pagination**: Page-based navigation with Previous/Next buttons
- **Mode Toggle**: Switch between pagination modes with preference persistence
- **View All**: Quick option to load all remaining items (for lists < 100 items)
- **Item Count Display**: Shows "Showing X-Y of Z" for all modes

### Accessibility (WCAG 2.1 AA Compliant)
- **Keyboard Navigation**: Tab key jumps from last item directly to pagination controls
- **ARIA Live Regions**: Announces newly loaded items to screen readers
- **Focus Management**: Auto-focus on first new item after Load More
- **Screen Reader Support**: Proper ARIA labels and semantic HTML

### Technical Features
- **Rate Limiting**: 10 requests per minute per session
- **Error Handling**: User-friendly error messages with retry option
- **Request Timeout**: 10-second timeout with graceful handling
- **Double-Click Prevention**: Guards against duplicate requests
- **Memory Monitoring**: Warns before loading 80+ items at once
- **Scroll Position Maintenance**: Maintains scroll at first new item after Load More

## Implementation Details

### Task Coverage

| Task | Description | Status |
|------|-------------|--------|
| T1 | Backend pagination endpoint | ✅ Implemented |
| T2 | Backend rate limiting | ✅ Implemented |
| T3 | ListContainer component | ✅ Implemented |
| T4 | LoadMoreButton component | ✅ Implemented |
| T5 | Scroll position maintenance | ✅ Implemented |
| T6 | ModeToggle component | ✅ Implemented |
| T7 | Preference persistence | ✅ Implemented |
| T8 | TraditionalPaginationControls | ✅ Implemented |
| T9 | Mode switching logic | ✅ Implemented |
| T10 | ViewAllButton component | ✅ Implemented |
| T11 | Client-side memory monitoring | ✅ Implemented |
| T12 | ItemCountDisplay component | ✅ Implemented |
| T13 | Keyboard navigation | ✅ Implemented |
| T14 | ARIA live region | ✅ Implemented |
| T15 | Double-click guard | ✅ Implemented |
| T16 | Request timeout handling | ✅ Implemented |
| T17 | Security review | ✅ Documented |

### Acceptance Criteria Coverage

All 14 acceptance criteria (AC-1 through AC-14) are fully implemented:

- **AC-1**: Load More button visible when more items available
- **AC-2**: Initial load displays 15-30 results
- **AC-3**: Load More appends exactly 30 items with scroll maintenance
- **AC-4**: Mode toggle switches pagination and persists preference
- **AC-5**: Traditional controls displayed when Load More disabled
- **AC-6**: Previous button scrolls to top
- **AC-7**: Footer always accessible
- **AC-8**: View All shown for lists < 100 items
- **AC-9**: View All loads all remaining items
- **AC-10**: Item count display shows "Showing X-Y of Z"
- **AC-11**: Tab key jumps to pagination controls
- **AC-12**: ARIA announces loaded items and moves focus
- **AC-13**: Load More button is visually prominent
- **AC-14**: Loading spinner shown during fetch

## Architecture

### Components

```
src/
├── api/
│   ├── server.js          # Express backend with rate limiting
│   └── client.js          # API client with timeout handling
├── components/
│   ├── ListContainer.js   # Main container component
│   ├── LoadMoreButton.js  # Load More button with loading state
│   ├── TraditionalPaginationControls.js  # Page-based navigation
│   ├── ModeToggle.js      # Mode switching control
│   ├── ViewAllButton.js   # View All quick action
│   └── ItemCountDisplay.js # Item count indicator
└── utils/
    ├── preferences.js      # localStorage preference management
    ├── ariaLiveRegion.js  # Accessibility announcements
    └── errorHandler.js     # Error display and retry

```

### Data Flow

1. **Initial Load**: ListContainer fetches 15-30 items on mount
2. **Load More**: Fetches 30 more items and appends to current list
3. **Page Change**: Fetches specific page and replaces current items
4. **Mode Switch**: Saves preference and reloads with appropriate mode

### API Contract

**Endpoint**: `GET /api/list-items`

**Query Parameters**:
- `offset` (number): 0-based offset for pagination
- `limit` (number): Number of items to return (1-100)

**Response**:
```json
{
  "items": [...],
  "totalCount": 150,
  "offset": 0,
  "limit": 30,
  "hasMore": true
}
```

**Rate Limiting**: 10 requests per minute per session (HTTP 429 on exceed)

**Authentication**: Requires Authorization header with Bearer token

## Usage

### Running the Demo

1. Install dependencies (if using real backend):
```bash
npm install
```

2. Start the server (optional - demo uses mock data):
```bash
npm start
```

3. Open `index.html` in a web browser

The demo runs with mock data by default and doesn't require the backend server.

### Integration

```javascript
import { ListContainer } from './src/components/ListContainer.js';

// Initialize with default options
const app = new ListContainer('container-id');

// Cleanup when done
app.destroy();
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Modern mobile browsers

## Security Considerations

### Preference Storage (T17)
- Uses localStorage for UI preferences (non-sensitive)
- Version-based validation prevents corruption
- Safe for client-side pagination mode preference
- For production with sensitive data, consider:
  - Server-side user preference storage
  - HttpOnly cookies for server access
  - Encryption if usage patterns are sensitive

### Rate Limiting (T2)
- 10 requests per minute per session
- Prevents API abuse
- Returns HTTP 429 with clear error message
- Client-side retry blocked for rate limit errors

### Authorization
- All API requests require authentication
- Items filtered by user authorization context
- Mock implementation includes auth middleware pattern

## Performance

- Initial load: 15-30 items (configurable)
- Incremental load: 30 items per request
- View All warning: Shows confirmation for 80+ items
- Request timeout: 10 seconds
- Smooth scroll animations for better UX

## Accessibility Features

- Semantic HTML with proper roles
- ARIA live regions for dynamic content
- Focus management after content updates
- Keyboard navigation optimization
- Clear visual feedback for all states
- Screen reader announcements
- High contrast button styles

## Future Enhancements

Potential improvements not in current scope:
- Virtual scrolling for very large lists
- Infinite scroll option
- Server-side preference storage
- Advanced filtering and sorting
- Batch operations on items
- Export functionality
