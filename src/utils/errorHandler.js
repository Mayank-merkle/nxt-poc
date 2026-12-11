/**
 * Error Handling Utility
 * Tasks: T16
 */

export class ErrorHandler {
  constructor(container) {
    this.container = container;
  }
  
  showError(error, options = {}) {
    const { onRetry } = options;
    
    let message = 'An error occurred';
    let details = '';
    let showRetry = !!onRetry;
    
    if (error.message === 'REQUEST_TIMEOUT') {
      message = 'Request timed out';
      details = 'The server took too long to respond. Please try again.';
    } else if (error.message === 'RATE_LIMIT_EXCEEDED') {
      message = 'Rate limit exceeded';
      details = 'Too many requests. Please wait a moment and try again.';
      showRetry = false; // Don't allow immediate retry on rate limit
    } else if (error.message?.includes('HTTP')) {
      message = 'Server error';
      details = error.message;
    } else {
      message = 'Network error';
      details = 'Please check your connection and try again.';
    }
    
    this.container.innerHTML = `
      <div class="error-message" role="alert">
        <div class="error-icon" aria-hidden="true">⚠️</div>
        <div class="error-content">
          <h3 class="error-title">${message}</h3>
          <p class="error-details">${details}</p>
          ${showRetry ? `
            <button class="btn btn-primary error-retry-btn" id="error-retry-btn">
              Try Again
            </button>
          ` : ''}
        </div>
      </div>
    `;
    
    if (showRetry) {
      const retryBtn = this.container.querySelector('#error-retry-btn');
      retryBtn.addEventListener('click', () => {
        this.clearError();
        onRetry();
      });
    }
    
    this.container.style.display = 'block';
  }
  
  clearError() {
    this.container.innerHTML = '';
    this.container.style.display = 'none';
  }
}
