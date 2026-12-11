/**
 * User preference persistence
 * Tasks: T7, T17
 * Criteria: AC-4
 */

const STORAGE_KEY = 'pagination_preference';
const STORAGE_VERSION = 1;

/**
 * Save pagination mode preference
 * @param {'loadMore' | 'traditional'} mode
 */
export function savePaginationPreference(mode) {
  try {
    const preference = {
      mode,
      version: STORAGE_VERSION,
      timestamp: Date.now()
    };
    
    // Use localStorage for persistence across sessions
    // Security note (T17): localStorage is acceptable for UI preferences
    // that don't contain sensitive data. For production, consider:
    // 1. Server-side storage for authenticated users
    // 2. HttpOnly cookies if preference needs server access
    // 3. Encryption if preference might leak usage patterns
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preference));
    
  } catch (error) {
    console.error('Failed to save pagination preference:', error);
    // Fail silently - preference saving is non-critical
  }
}

/**
 * Load pagination mode preference
 * @returns {'loadMore' | 'traditional' | null}
 */
export function loadPaginationPreference() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return null;
    }
    
    const preference = JSON.parse(stored);
    
    // Validate version and structure
    if (preference.version !== STORAGE_VERSION) {
      // Clear outdated preference
      clearPaginationPreference();
      return null;
    }
    
    // Validate mode value
    if (preference.mode !== 'loadMore' && preference.mode !== 'traditional') {
      clearPaginationPreference();
      return null;
    }
    
    return preference.mode;
    
  } catch (error) {
    console.error('Failed to load pagination preference:', error);
    return null;
  }
}

/**
 * Clear saved preference
 */
export function clearPaginationPreference() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear pagination preference:', error);
  }
}
