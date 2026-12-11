/**
 * Traditional Pagination Controls Component
 * Tasks: T8, T13
 * Criteria: AC-5, AC-6, AC-11
 */

export class TraditionalPaginationControls {
  constructor(container, options = {}) {
    this.container = container;
    this.onPageChange = options.onPageChange || (() => {});
    this.currentPage = 1;
    this.totalPages = 1;
    this.pageSize = options.pageSize || 30;
    
    this.render();
  }
  
  render() {
    this.container.innerHTML = `
      <div class="traditional-pagination">
        <button 
          id="prev-page-btn" 
          class="btn btn-secondary"
          aria-label="Previous Page"
        >
          Previous
        </button>
        
        <div class="page-numbers" role="navigation" aria-label="Pagination">
          <span id="page-numbers-container"></span>
        </div>
        
        <button 
          id="next-page-btn" 
          class="btn btn-secondary"
          aria-label="Next Page"
        >
          Next
        </button>
      </div>
    `;
    
    this.prevButton = this.container.querySelector('#prev-page-btn');
    this.nextButton = this.container.querySelector('#next-page-btn');
    this.pageNumbersContainer = this.container.querySelector('#page-numbers-container');
    
    this.prevButton.addEventListener('click', () => this.goToPage(this.currentPage - 1));
    this.nextButton.addEventListener('click', () => this.goToPage(this.currentPage + 1));
    
    this.updateControls();
  }
  
  update(currentPage, totalPages) {
    this.currentPage = currentPage;
    this.totalPages = totalPages;
    this.updateControls();
  }
  
  updateControls() {
    // Update Previous button
    this.prevButton.disabled = this.currentPage <= 1;
    
    // Update Next button
    this.nextButton.disabled = this.currentPage >= this.totalPages;
    
    // Update page numbers
    this.renderPageNumbers();
  }
  
  renderPageNumbers() {
    const pages = this.getPageRange();
    
    this.pageNumbersContainer.innerHTML = pages.map(page => {
      if (page === '...') {
        return '<span class="page-ellipsis" aria-hidden="true">...</span>';
      }
      
      const isCurrent = page === this.currentPage;
      return `
        <button 
          class="btn btn-page ${isCurrent ? 'active' : ''}"
          data-page="${page}"
          aria-label="Page ${page}"
          aria-current="${isCurrent ? 'page' : 'false'}"
          ${isCurrent ? 'disabled' : ''}
        >
          ${page}
        </button>
      `;
    }).join('');
    
    // Add event listeners to page number buttons
    this.pageNumbersContainer.querySelectorAll('.btn-page').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const page = parseInt(e.target.dataset.page);
        this.goToPage(page);
      });
    });
  }
  
  getPageRange() {
    // Show at most 7 page numbers with ellipsis
    // Pattern: [1] ... [current-1] [current] [current+1] ... [last]
    const pages = [];
    const maxVisible = 7;
    
    if (this.totalPages <= maxVisible) {
      // Show all pages
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);
      
      // Calculate range around current page
      const rangeStart = Math.max(2, this.currentPage - 1);
      const rangeEnd = Math.min(this.totalPages - 1, this.currentPage + 1);
      
      // Add ellipsis after first page if needed
      if (rangeStart > 2) {
        pages.push('...');
      }
      
      // Add pages around current
      for (let i = rangeStart; i <= rangeEnd; i++) {
        pages.push(i);
      }
      
      // Add ellipsis before last page if needed
      if (rangeEnd < this.totalPages - 1) {
        pages.push('...');
      }
      
      // Always show last page
      pages.push(this.totalPages);
    }
    
    return pages;
  }
  
  async goToPage(page) {
    if (page < 1 || page > this.totalPages || page === this.currentPage) {
      return;
    }
    
    this.currentPage = page;
    this.updateControls();
    
    // AC-6: Scroll to top when changing pages
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    await this.onPageChange(page);
  }
  
  setVisible(visible) {
    this.container.style.display = visible ? 'flex' : 'none';
  }
  
  destroy() {
    if (this.prevButton) {
      this.prevButton.removeEventListener('click', this.goToPage);
    }
    if (this.nextButton) {
      this.nextButton.removeEventListener('click', this.goToPage);
    }
  }
}
