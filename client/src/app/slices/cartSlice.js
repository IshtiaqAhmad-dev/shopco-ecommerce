import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  fetchCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCartApi,
  mergeGuestCartApi,
} from '../../api/cartApi';
import { readGuestCart, writeGuestCart, clearGuestCart } from '../../utils/guestCart';

/*
 * Section 7.4's Cart routes are Private-only, and Phase 1's auth frontend
 * (src/features/auth/) isn't wired up in this codebase yet. So this slice
 * talks to the real DB cart whenever a request succeeds, and falls back to
 * a localStorage "guest cart" whenever /api/cart responds 401 (not logged
 * in) — no separate "am I logged in" flag to keep in sync elsewhere.
 *
 * Hook point for later: once login exists, dispatch `mergeGuestCart()`
 * from the login-success handler. It folds whatever's in localStorage into
 * the DB cart (Section 10: "guest cart in localStorage merged on login")
 * and clears local storage.
 */

const guestLineId = (productId, variant = {}) =>
  `${productId}::${variant.size || ''}::${variant.color || ''}`;

const initialState = {
  items: [],
  isGuest: true,
  status: 'idle', // idle | loading | succeeded | failed
  error: null,
  mutating: false, // true while an add/update/remove/clear request is in flight
};

export const loadCart = createAsyncThunk('cart/loadCart', async (_, { rejectWithValue }) => {
  try {
    const items = await fetchCart();
    return { items, isGuest: false };
  } catch (err) {
    if (err.status === 401) {
      return { items: readGuestCart(), isGuest: true };
    }
    return rejectWithValue(err.message);
  }
});

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, name, image, price, variant, qty = 1 }, { getState, rejectWithValue }) => {
    const normalizedVariant = variant || {};
    const { isGuest } = getState().cart;

    if (!isGuest) {
      try {
        return { items: await addCartItem({ productId, quantity: qty, variant: normalizedVariant }), isGuest: false };
      } catch (err) {
        if (err.status !== 401) return rejectWithValue(err.message);
        // session expired between page load and this click — fall through to guest handling below
      }
    }

    const items = readGuestCart();
    const lineId = guestLineId(productId, normalizedVariant);
    const existing = items.find((i) => i.lineId === lineId);
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({ lineId, productId, name, image, price, variant: normalizedVariant, qty });
    }
    writeGuestCart(items);
    return { items, isGuest: true };
  }
);

export const updateQty = createAsyncThunk(
  'cart/updateQty',
  async ({ lineId, productId, variant, qty }, { getState, rejectWithValue }) => {
    const normalizedVariant = variant || {};
    const safeQty = Math.max(1, qty);
    const { isGuest } = getState().cart;

    if (!isGuest) {
      try {
        return {
          items: await updateCartItem({ productId, quantity: safeQty, variant: normalizedVariant }),
          isGuest: false,
        };
      } catch (err) {
        return rejectWithValue(err.message);
      }
    }

    const items = readGuestCart();
    const item = items.find((i) => i.lineId === lineId);
    if (item) item.qty = safeQty;
    writeGuestCart(items);
    return { items, isGuest: true };
  }
);

export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async ({ lineId, productId, variant }, { getState, rejectWithValue }) => {
    const normalizedVariant = variant || {};
    const { isGuest } = getState().cart;

    if (!isGuest) {
      try {
        return { items: await removeCartItem({ productId, variant: normalizedVariant }), isGuest: false };
      } catch (err) {
        return rejectWithValue(err.message);
      }
    }

    const items = readGuestCart().filter((i) => i.lineId !== lineId);
    writeGuestCart(items);
    return { items, isGuest: true };
  }
);

export const clearCart = createAsyncThunk('cart/clearCart', async (_, { getState, rejectWithValue }) => {
  const { isGuest } = getState().cart;
  if (!isGuest) {
    try {
      await clearCartApi();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  } else {
    clearGuestCart();
  }
  return { items: [], isGuest };
});

// See the hook-point note above — call this once, right after login.
export const mergeGuestCart = createAsyncThunk('cart/mergeGuestCart', async (_, { rejectWithValue }) => {
  const guestItems = readGuestCart();

  if (guestItems.length === 0) {
    try {
      return { items: await fetchCart(), isGuest: false };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }

  try {
    const items = await mergeGuestCartApi(
      guestItems.map((i) => ({ productId: i.productId, quantity: i.qty, variant: i.variant }))
    );
    clearGuestCart();
    return { items, isGuest: false };
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadCart.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadCart.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to load cart';
      })
      // Every other thunk in this slice (addToCart, updateQty, removeFromCart,
      // clearCart, mergeGuestCart) shares the same { items, isGuest } payload
      // shape on success — one matcher instead of five near-identical cases.
      .addMatcher(
        (action) => action.type.startsWith('cart/') && action.type.endsWith('/fulfilled'),
        (state, action) => {
          state.status = 'succeeded';
          state.items = action.payload.items;
          state.isGuest = action.payload.isGuest;
          state.mutating = false;
          state.error = null;
        }
      )
      .addMatcher(
        (action) =>
          action.type.startsWith('cart/') &&
          action.type.endsWith('/pending') &&
          action.type !== 'cart/loadCart/pending',
        (state) => {
          state.mutating = true;
        }
      )
      .addMatcher(
        (action) =>
          action.type.startsWith('cart/') &&
          action.type.endsWith('/rejected') &&
          action.type !== 'cart/loadCart/rejected',
        (state, action) => {
          state.mutating = false;
          state.error = action.payload || 'Cart action failed';
        }
      );
  },
});

export default cartSlice.reducer;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) => state.cart.items.reduce((sum, i) => sum + i.qty, 0);
export const selectCartSubtotal = (state) => state.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
export const selectCartStatus = (state) => state.cart.status;
export const selectCartMutating = (state) => state.cart.mutating;
