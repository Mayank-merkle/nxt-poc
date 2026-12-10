/**
 * ItemsList Component
 * Task T4: Remove pagination UI components from frontend list view
 * Task T5: Update frontend data fetching to call unpaginated endpoint
 * Task T6: Implement client-side virtualization for lists exceeding 1000 items
 */
import React, { useState, useEffect, useRef } from 'react';
import { FixedSizeList as VirtualList } from 'react-window';
import { fetchAllItems } from '../api/itemsApi';
import './ItemsList.css';

const VIRTUALIZATION_THRESHOLD = 1000;
const ITEM_HEIGHT = 60;
const LIST_HEIGHT = 600;

const ItemsList = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const listRef = useRef(null);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // T5: Call unpaginated endpoint - single request for all items (AC-2)
      const data = await fetchAllItems();
      setItems(data.items);
      
      console.log(`Loaded ${data.items.length} items in single request`);
    } catch (err) {
      setError(err.message || 'Failed to load items');
      console.error('Error loading items:', err);
    } finally {
      setLoading(false);
    }
  };

  // T6: Virtualized row renderer for large lists
  const renderVirtualizedRow = ({ index, style }) => {
    const item = items[index];
    return (
      <div style={style} className="item-row virtualized">
        <div className="item-id">{item.id}</div>
        <div className="item-name">{item.name}</div>
        <div className="item-created">{new Date(item.created_at).toLocaleDateString()}</div>
        {item.status && <div className="item-status">{item.status}</div>}
      </div>
    );
  };

  // Regular row renderer for small lists
  const renderRegularRow = (item) => (
    <div key={item.id} className="item-row">
      <div className="item-id">{item.id}</div>
      <div className="item-name">{item.name}</div>
      <div className="item-created">{new Date(item.created_at).toLocaleDateString()}</div>
      {item.status && <div className="item-status">{item.status}</div>}
    </div>
  );

  if (loading) {
    return <div className="items-list-loading">Loading all items...</div>;
  }

  if (error) {
    return (
      <div className="items-list-error">
        <p>Error: {error}</p>
        <button onClick={loadItems}>Retry</button>
      </div>
    );
  }

  // T6: Use virtualization for lists exceeding 1000 items
  const useVirtualization = items.length > VIRTUALIZATION_THRESHOLD;

  return (
    <div className="items-list-container">
      <div className="items-list-header">
        <h2>Items</h2>
        <div className="items-list-info">
          <span>Total: {items.length} items</span>
          {useVirtualization && (
            <span className="virtualization-badge">Virtualized</span>
          )}
        </div>
      </div>

      {/* T4: No pagination controls - removed next/previous buttons, page numbers, page size selectors (AC-1) */}
      
      <div className="items-list-content">
        {useVirtualization ? (
          // T6: Client-side virtualization for large lists
          <VirtualList
            ref={listRef}
            height={LIST_HEIGHT}
            itemCount={items.length}
            itemSize={ITEM_HEIGHT}
            width="100%"
            className="items-virtual-list"
          >
            {renderVirtualizedRow}
          </VirtualList>
        ) : (
          // Regular rendering for smaller lists
          <div className="items-regular-list">
            {items.map(renderRegularRow)}
          </div>
        )}
      </div>

      {/* AC-1: All items displayed in single flat list without pagination controls */}
      <div className="items-list-footer">
        <span>Showing all {items.length} items</span>
      </div>
    </div>
  );
};

export default ItemsList;
