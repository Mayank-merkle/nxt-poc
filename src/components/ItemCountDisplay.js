/**
 * Item Count Display Component
 * Tasks: T12
 * Criteria: AC-10
 */

export class ItemCountDisplay {
  constructor(container, options = {}) {
    this.container = container;
    this.currentStart = 0;
    this.currentEnd = 0;
    this.totalCount = 0;
    
    this.render();
  }
  
  render() {
    this.container.innerHTML = `
      <div class="item-count-display" aria-live="polite" aria-atomic="true">
        <span id="count-text"></span>
      </div>
    `;
    
    this.countText = this.container.querySelector('#count-text');
    this.updateDisplay();
  }
  
  update(currentStart, currentEnd, totalCount) {
    this.currentStart = currentStart;
    this.currentEnd = currentEnd;
    this.totalCount = totalCount;
    this.updateDisplay();
  }
  
  updateDisplay() {
    if (this.totalCount === 0) {
      this.countText.textContent = 'No items to display';
    } else {
      // AC-10: Show "Showing X-Y of Z" format
      this.countText.textContent = `Showing ${this.currentStart + 1}-${this.currentEnd} of ${this.totalCount}`;
    }
  }
  
  setVisible(visible) {
    this.container.style.display = visible ? 'block' : 'none';
  }
}
