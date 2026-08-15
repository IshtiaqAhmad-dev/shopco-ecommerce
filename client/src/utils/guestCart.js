const STORAGE_KEY = 'shopco_guest_cart';

// Guest (logged-out) cart lives in localStorage only, keyed by lineId
// (productId + variant) so it merges cleanly into the DB cart on login
// (Section 10: "guest cart in localStorage merged on login").
export const readGuestCart = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const writeGuestCart = (items) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // localStorage can throw in private-browsing/storage-full edge cases —
    // failing silently just means the guest cart doesn't persist this time
  }
};

export const clearGuestCart = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* see writeGuestCart */
  }
};
