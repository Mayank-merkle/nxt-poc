# nxt-poc

Barebones demo repo for LoopCoreNXT24Innovator's cloud workspace cloning POC.

## Deployment & Cache Strategy

### Timestamp Freshness

The footer timestamp in `index.html` is generated client-side using JavaScript (`new Date()`) and displays the current UTC time when the page loads in the visitor's browser.

**Cache Considerations:**

- **HTML Caching**: The HTML file itself can be cached aggressively (CDN, browser cache) without affecting timestamp accuracy, since the timestamp is computed at page-load time in the browser, not embedded during build.
  
- **Client-Side Generation**: Each visitor sees the timestamp reflecting their own local system time converted to UTC. This means:
  - No server-side timestamp injection is required
  - No build-time cache invalidation needed for timestamp updates
  - The timestamp updates automatically on every page load/refresh
  
- **Alternative Build-Time Strategy**: If a true "last deployment" timestamp is needed instead of "current time," consider:
  1. Injecting a build timestamp during CI/CD (e.g., `sed` replacement of a placeholder)
  2. Setting appropriate cache headers (`Cache-Control`, `ETag`) to balance freshness vs performance
  3. Implementing cache-busting via query parameters or versioned filenames when the deployment changes

**Current Implementation**: Client-side timestamp generation ensures visitors always see fresh UTC time without requiring cache invalidation or build-time injection.
