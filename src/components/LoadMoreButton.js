/**
 * Load More Button Component
 * Tasks: T4, T14, T15
 * Criteria: AC-1, AC-3, AC-13, AC-14, AC-12
 */

export class LoadMoreButton {
  constructor(container, options = {}) {
    this.container = container;
    this.onLoadMore = options.onLoadMore || (() => {});
    this.isLoading = false;
    this.isDisabled = false;
    this.clickGuard = false; // T15: Double-click prevention
    
    this.render();
  }
  
  render() {
    this.container.innerHTML = `
      <div class="load-more-container">
        <button 
          id="load-more-btn" 
          class="btn btn-primary load-more-btn"
          aria-label="Load More Results"
        >
          <span class="btn-text">Load More</span>
          <span class="spinner" style="display: none;" aria-hidden="true">
            <span class="spinner-icon">⟳</span>
          </span>
        </button>
      </div>
    `;
    
    this.button = this.container.querySelector('#load-more-btn');
    this.buttonText = this.container.querySelector('.btn-text');
    this.spinner = this.container.querySelector('.spinner');
    
    this.button.addEventListener('click', () => this.handleClick());
  }
  
  async handleClick() {
    // T15: Double-click guard
    if (this.clickGuard || this.isLoading || this.isDisabled) {
      return;
    }
    
    this.clickGuard = true;
    this.setLoading(true);
    
    try {
      await this.onLoadMore();
    } catch (error) {
      console.error('Load more failed:', error);
    } finally {
      // Reset click guard after short delay
      setTimeout(() => {
        this.clickGuard = false;
      }, 300);
      this.setLoading(false);
    }
  }
  
  setLoading(loading) {
    this.isLoading = loading;
    
    if (loading) {
      // AC-14: Show loading state
      this.button.disabled = true;
      this.button.classList.add('loading');
      this.buttonText.textContent = 'Loading...';
      this.spinner.style.display = 'inline-block';
      this.button.setAttribute('aria-busy', 'true');
    } else {
      this.button.disabled = this.isDisabled;
      this.button.classList.remove('loading');
      this.buttonText.textContent = 'Load More';
      this.spinner.style.display = 'none';
      this.button.setAttribute('aria-busy', 'false');
    }
  }
  
  setVisible(visible) {
    this.container.style.display = visible ? 'block' : 'none';
  }
  
  setDisabled(disabled) {
    this.isDisabled = disabled;
    this.button.disabled = disabled;
  }
  
  destroy() {
    if (this.button) {
      this.button.removeEventListener('click', this.handleClick);
    }
  }
}
