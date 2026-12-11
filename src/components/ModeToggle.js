/**
 * Mode Toggle Component
 * Tasks: T6
 * Criteria: AC-4
 */

export class ModeToggle {
  constructor(container, options = {}) {
    this.container = container;
    this.onModeChange = options.onModeChange || (() => {});
    this.currentMode = options.initialMode || 'loadMore';
    
    this.render();
  }
  
  render() {
    this.container.innerHTML = `
      <div class="mode-toggle-container">
        <label class="mode-toggle-label">
          <input 
            type="checkbox" 
            id="mode-toggle-checkbox"
            ${this.currentMode === 'traditional' ? 'checked' : ''}
            aria-label="Toggle pagination mode"
          />
          <span class="toggle-text">Use traditional pagination</span>
        </label>
      </div>
    `;
    
    this.checkbox = this.container.querySelector('#mode-toggle-checkbox');
    this.checkbox.addEventListener('change', (e) => this.handleToggle(e));
  }
  
  handleToggle(e) {
    const newMode = e.target.checked ? 'traditional' : 'loadMore';
    this.currentMode = newMode;
    this.onModeChange(newMode);
  }
  
  setMode(mode) {
    this.currentMode = mode;
    if (this.checkbox) {
      this.checkbox.checked = mode === 'traditional';
    }
  }
  
  destroy() {
    if (this.checkbox) {
      this.checkbox.removeEventListener('change', this.handleToggle);
    }
  }
}
