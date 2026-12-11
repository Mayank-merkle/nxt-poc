/**
 * ARIA Live Region for accessibility announcements
 * Tasks: T14
 * Criteria: AC-12
 */

export class AriaLiveRegion {
  constructor() {
    this.region = null;
    this.initialize();
  }
  
  initialize() {
    // Create ARIA live region if it doesn't exist
    this.region = document.getElementById('aria-live-region');
    
    if (!this.region) {
      this.region = document.createElement('div');
      this.region.id = 'aria-live-region';
      this.region.className = 'sr-only'; // Screen reader only
      this.region.setAttribute('aria-live', 'polite');
      this.region.setAttribute('aria-atomic', 'true');
      this.region.setAttribute('role', 'status');
      document.body.appendChild(this.region);
    }
  }
  
  /**
   * Announce a message to screen readers
   * AC-12: Announce the number of newly loaded items
   * @param {string} message
   */
  announce(message) {
    if (!this.region) {
      this.initialize();
    }
    
    // Clear and set message
    this.region.textContent = '';
    setTimeout(() => {
      this.region.textContent = message;
    }, 100);
  }
  
  /**
   * Announce loaded items count
   * @param {number} count
   */
  announceLoadedItems(count) {
    const message = count === 1 
      ? '1 new item loaded' 
      : `${count} new items loaded`;
    this.announce(message);
  }
  
  /**
   * Clear the announcement
   */
  clear() {
    if (this.region) {
      this.region.textContent = '';
    }
  }
}

// Global instance
export const ariaLiveRegion = new AriaLiveRegion();
