/**
 * List Container Component
 * Tasks: T3, T5, T9, T13
 * Criteria: AC-2, AC-7, AC-3, AC-4, AC-5, AC-11
 */

import { createMockAPI } from '../api/client.js';
import { LoadMoreButton } from './LoadMoreButton.js';
import { TraditionalPaginationControls } from './TraditionalPaginationControls.js';
import { ModeToggle } from './ModeToggle.js';
import { ViewAllButton } from './ViewAllButton.js';
import { ItemCountDisplay } from './ItemCountDisplay.js';
import { savePaginationPreference, loadPaginationPreference } from '../utils/preferences.js';
import { ariaLiveRegion } from '../utils/ariaLiveRegion.js';
import { ErrorHandler } from '../utils/errorHandler.js';

export class ListContainer {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    if (!this.container) {
      throw new Error(`Container with id "${containerId}" not found`);
    }
    
    // Use mock API for demo
    this.api = createMockAPI();
    
    // State
    this.items = [];
    this.totalCount = 0;
    this.currentOffset = 0;
    this.currentPage = 1;
    this.pageSize = 30; // AC-3: 30 items per page/load
    this.initialPageSize = 20; // AC-2: Initial load 15-30 items
    this.isLoading = false;
    
    // Load persisted preference (T7, T9)
    const savedMode = loadPaginationPreference();
    this.paginationMode = savedMode || 'loadMore'; // Default to Load More
    
    this.initialize();
  }
  
  initialize() {
    this.container.innerHTML = `
      <div class="list-view">
        <!-- Mode Toggle (T6) -->
        <div id="mode-toggle"></div>
        
        <!-- Item Count Display (T12) -->
        <div id="item-count"></div>
        
        <!-- Error Container (T16) -->
        <div id="error-container" style="display: none;"></div>
        
        <!-- List Items Container (T3) -->
        <div id="list-items" role="list"></div>
        
        <!-- Load More Controls -->
        <div id="load-more-controls" style="display: none;">
          <div id="view-all-container"></div>
          <div id="load-more-container"></div>
        </div>
        
        <!-- Traditional Pagination Controls -->
        <div id="traditional-pagination" style="display: none;"></div>
        
        <!-- Footer (AC-7) -->
        <footer class="page-footer">
          <p>© 2024 Your Company. All rights reserved.</p>
        </footer>
      </div>
    `;
    
    // Initialize components
    this.listItemsContainer = document.getElementById('list-items');
    this.loadMoreControlsContainer = document.getElementById('load-more-controls');
    this.traditionalPaginationContainer = document.getElementById('traditional-pagination');
    
    // Initialize sub-components
    this.modeToggle = new ModeToggle(
      document.getElementById('mode-toggle'),
      {
        initialMode: this.paginationMode,
        onModeChange: (mode) => this.handleModeChange(mode)
      }
    );
    
    this.itemCountDisplay = new ItemCountDisplay(
      document.getElementById('item-count')
    );
    
    this.loadMoreButton = new LoadMoreButton(
      document.getElementById('load-more-container'),
      {
        onLoadMore: () => this.loadMore()
      }
    );
    
    this.viewAllButton = new ViewAllButton(
      document.getElementById('view-all-container'),
      {
        onViewAll: () => this.viewAll(),
        totalCount: 0,
        currentCount: 0
      }
    );
    
    this.traditionalPagination = new TraditionalPaginationControls(
      this.traditionalPaginationContainer,
      {
        pageSize: this.pageSize,
        onPageChange: (page) => this.changePage(page)
      }
    );
    
    this.errorHandler = new ErrorHandler(
      document.getElementById('error-container')
    );
    
    // Apply keyboard navigation (T13)
    this.setupKeyboardNavigation();
    
    // Load initial data (AC-2)
    this.loadInitialData();
  }
  
  async loadInitialData() {
    try {
      this.isLoading = true;
      const response = await this.api.fetchListItems(0, this.initialPageSize);
      
      this.items = response.items;
      this.totalCount = response.totalCount;
      this.currentOffset = response.items.length;
      
      this.renderItems();
      this.updateControls();
      
    } catch (error) {
      console.error('Failed to load initial data:', error);
      this.errorHandler.showError(error, {
        onRetry: () => this.loadInitialData()
      });
    } finally {
      this.isLoading = false;
    }
  }
  
  async loadMore() {
    if (this.isLoading) return;
    
    try {
      this.isLoading = true;
      this.errorHandler.clearError();
      
      // AC-3: Load exactly 30 more items
      const response = await this.api.fetchListItems(this.currentOffset, this.pageSize);
      
      const newItems = response.items;
      const previousItemCount = this.items.length;
      
      // Store scroll position for restoration (T5)
      const scrollBefore = window.scrollY;
      const firstNewItemIndex = this.items.length;
      
      // Append new items
      this.items = [...this.items, ...newItems];
      this.currentOffset += newItems.length;
      
      this.renderItems();
      this.updateControls();
      
      // AC-3, T5: Maintain scroll position at or near first newly loaded item
      this.$nextTick(() => {
        const firstNewItem = this.listItemsContainer.children[firstNewItemIndex];
        if (firstNewItem) {
          firstNewItem.scrollIntoView({ behavior: 'smooth', block: 'start' });
          // AC-12: Move focus to first new item for screen readers
          firstNewItem.setAttribute('tabindex', '-1');
          firstNewItem.focus();
        }
      });
      
      // AC-12: Announce loaded items to screen readers
      ariaLiveRegion.announceLoadedItems(newItems.length);
      
    } catch (error) {
      console.error('Failed to load more items:', error);
      this.errorHandler.showError(error, {
        onRetry: () => this.loadMore()
      });
    } finally {
      this.isLoading = false;
    }
  }
  
  async viewAll() {
    if (this.isLoading) return;
    
    try {
      this.isLoading = true;
      this.errorHandler.clearError();
      
      // AC-9: Load all remaining items
      const remaining = this.totalCount - this.items.length;
      const response = await this.api.fetchListItems(this.currentOffset, remaining);
      
      const newItems = response.items;
      this.items = [...this.items, ...newItems];
      this.currentOffset = this.items.length;
      
      this.renderItems();
      this.updateControls();
      
      ariaLiveRegion.announceLoadedItems(newItems.length);
      
    } catch (error) {
      console.error('Failed to view all items:', error);
      this.errorHandler.showError(error, {
        onRetry: () => this.viewAll()
      });
    } finally {
      this.isLoading = false;
    }
  }
  
  async changePage(page) {
    if (this.isLoading) return;
    
    try {
      this.isLoading = true;
      this.errorHandler.clearError();
      
      const offset = (page - 1) * this.pageSize;
      const response = await this.api.fetchListItems(offset, this.pageSize);
      
      // AC-5: Replace current items (not append)
      this.items = response.items;
      this.currentPage = page;
      this.currentOffset = offset + response.items.length;
      
      this.renderItems();
      this.updateControls();
      
      // AC-6: Scroll to top is handled in TraditionalPaginationControls
      
    } catch (error) {
      console.error('Failed to change page:', error);
      this.errorHandler.showError(error, {
        onRetry: () => this.changePage(page)
      });
    } finally {
      this.isLoading = false;
    }
  }
  
  renderItems() {
    // Clear existing items
    this.listItemsContainer.innerHTML = '';
    
    if (this.items.length === 0) {
      this.listItemsContainer.innerHTML = '<p class="empty-message">No items to display</p>';
      return;
    }
    
    // Render items
    this.items.forEach((item, index) => {
      const itemElement = document.createElement('div');
      itemElement.className = 'list-item';
      itemElement.setAttribute('role', 'listitem');
      itemElement.innerHTML = `
        <h3 class="item-title">${item.title}</h3>
        <p class="item-description">${item.description}</p>
        <small class="item-date">${new Date(item.createdAt).toLocaleDateString()}</small>
      `;
      this.listItemsContainer.appendChild(itemElement);
    });
  }
  
  updateControls() {
    const hasMore = this.currentOffset < this.totalCount;
    const totalPages = Math.ceil(this.totalCount / this.pageSize);
    
    // Update item count display (AC-10)
    const displayEnd = Math.min(this.items.length, this.totalCount);
    this.itemCountDisplay.update(0, displayEnd, this.totalCount);
    
    if (this.paginationMode === 'loadMore') {
      // Show Load More controls
      this.loadMoreControlsContainer.style.display = 'block';
      this.traditionalPaginationContainer.style.display = 'none';
      
      // AC-1: Show Load More button if more items available
      this.loadMoreButton.setVisible(hasMore);
      
      // AC-8, AC-9: Show View All if total < 100
      this.viewAllButton.update(this.totalCount, this.items.length);
      this.viewAllButton.setVisible(hasMore && this.totalCount < 100);
      
    } else {
      // Show Traditional Pagination controls
      this.loadMoreControlsContainer.style.display = 'none';
      this.traditionalPaginationContainer.style.display = 'flex';
      
      // AC-5: Display traditional controls
      this.traditionalPagination.update(this.currentPage, totalPages);
    }
  }
  
  handleModeChange(mode) {
    // AC-4: Switch pagination mode and persist preference
    this.paginationMode = mode;
    savePaginationPreference(mode);
    
    // Reset to page 1 when switching modes
    if (mode === 'traditional') {
      this.currentPage = 1;
      this.changePage(1);
    } else {
      // Reload in Load More mode
      this.items = [];
      this.currentOffset = 0;
      this.loadInitialData();
    }
  }
  
  setupKeyboardNavigation() {
    // AC-11, T13: Allow Tab to jump from last item to pagination controls
    this.listItemsContainer.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && !e.shiftKey) {
        const items = this.listItemsContainer.querySelectorAll('.list-item');
        const lastItem = items[items.length - 1];
        
        if (document.activeElement === lastItem || 
            lastItem?.contains(document.activeElement)) {
          e.preventDefault();
          
          // Focus on appropriate control based on mode
          if (this.paginationMode === 'loadMore') {
            const loadMoreBtn = document.getElementById('load-more-btn');
            const viewAllBtn = document.getElementById('view-all-btn');
            const target = viewAllBtn?.offsetParent ? viewAllBtn : loadMoreBtn;
            target?.focus();
          } else {
            const prevBtn = document.getElementById('prev-page-btn');
            prevBtn?.focus();
          }
        }
      }
    });
  }
  
  // Helper to execute code after DOM updates
  $nextTick(callback) {
    setTimeout(callback, 0);
  }
  
  destroy() {
    this.loadMoreButton?.destroy();
    this.traditionalPagination?.destroy();
    this.modeToggle?.destroy();
    this.viewAllButton?.destroy();
  }
}
