/**
 * View All Button Component
 * Tasks: T10, T11
 * Criteria: AC-8, AC-9
 */

export class ViewAllButton {
  constructor(container, options = {}) {
    this.container = container;
    this.onViewAll = options.onViewAll || (() => {});
    this.totalCount = options.totalCount || 0;
    this.currentCount = options.currentCount || 0;
    this.isLoading = false;
    
    this.render();
  }
  
  render() {
    // AC-8: Show if total < 100 items
    if (this.totalCount >= 100) {
      this.container.style.display = 'none';
      return;
    }
    
    const remainingCount = this.totalCount - this.currentCount;
    
    this.container.innerHTML = `
      <div class="view-all-container">
        <button 
          id="view-all-btn" 
          class="btn btn-secondary view-all-btn"
          aria-label="View all remaining ${remainingCount} items"
        >
          View All (${remainingCount} more)
        </button>
      </div>
    `;
    
    this.button = this.container.querySelector('#view-all-btn');
    this.button.addEventListener('click', () => this.handleClick());
    
    this.container.style.display = remainingCount > 0 ? 'block' : 'none';
  }
  
  async handleClick() {
    if (this.isLoading) {
      return;
    }
    
    // T11: Memory monitoring warning
    const remainingCount = this.totalCount - this.currentCount;
    if (remainingCount >= 80) {
      const confirmed = confirm(
        `You are about to load ${remainingCount} items. This may impact browser performance. Continue?`
      );
      if (!confirmed) {
        return;
      }
    }
    
    this.isLoading = true;
    this.button.disabled = true;
    this.button.textContent = 'Loading...';
    
    try {
      await this.onViewAll();
    } catch (error) {
      console.error('View all failed:', error);
      this.button.disabled = false;
      this.button.textContent = `View All (${remainingCount} more)`;
    } finally {
      this.isLoading = false;
    }
  }
  
  update(totalCount, currentCount) {
    this.totalCount = totalCount;
    this.currentCount = currentCount;
    this.render();
  }
  
  setVisible(visible) {
    if (this.totalCount >= 100) {
      this.container.style.display = 'none';
    } else {
      this.container.style.display = visible ? 'block' : 'none';
    }
  }
  
  destroy() {
    if (this.button) {
      this.button.removeEventListener('click', this.handleClick);
    }
  }
}
