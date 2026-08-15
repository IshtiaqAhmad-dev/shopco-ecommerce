import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchWishlist, addWishlistItem, removeWishlistItem } from '../../api/wishlistApi';

// Wishlist requires an authenticated user (User.wishlist, Section 5.2) —
// unlike the cart there's no guest/localStorage fallback here. A 401 just
// means "not logged in yet"; `requiresAuth` lets components prompt for
// sign-in instead of silently no-op-ing.

export const loadWishlist = createAsyncThunk('wishlist/load', async (_, { rejectWithValue }) => {
  try {
    return await fetchWishlist();
  } catch (err) {
    return rejectWithValue({ message: err.message, status: err.status });
  }
});

export const toggleWishlistItem = createAsyncThunk(
  'wishlist/toggle',
  async (productId, { getState, rejectWithValue }) => {
    const alreadyIn = getState().wishlist.items.some((i) => i.productId === productId);
    try {
      return alreadyIn ? await removeWishlistItem(productId) : await addWishlistItem(productId);
    } catch (err) {
      return rejectWithValue({ message: err.message, status: err.status });
    }
  }
);

const initialState = {
  items: [],
  status: 'idle', // idle | loading | succeeded | failed
  error: null,
  requiresAuth: false,
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadWishlist.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(loadWishlist.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
        state.requiresAuth = false;
      })
      .addCase(loadWishlist.rejected, (state, action) => {
        state.status = 'failed';
        state.requiresAuth = action.payload?.status === 401;
        state.error = action.payload?.message;
      })
      .addCase(toggleWishlistItem.fulfilled, (state, action) => {
        state.items = action.payload;
        state.requiresAuth = false;
      })
      .addCase(toggleWishlistItem.rejected, (state, action) => {
        state.requiresAuth = action.payload?.status === 401;
        state.error = action.payload?.message;
      });
  },
});

export default wishlistSlice.reducer;

export const selectWishlistItems = (state) => state.wishlist.items;
export const selectIsWishlisted = (productId) => (state) =>
  state.wishlist.items.some((i) => i.productId === productId);
export const selectWishlistRequiresAuth = (state) => state.wishlist.requiresAuth;
