import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchProducts, fetchProductById } from '../../api/productApi';

// Product listing (Home rails + Category/Shop page) and single product
// detail live in one slice since they share the same shape of loading/error
// handling and are rarely needed at the same time.

export const loadProducts = createAsyncThunk(
  'products/loadProducts',
  async (params, { rejectWithValue }) => {
    try {
      return await fetchProducts(params);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const loadProductById = createAsyncThunk(
  'products/loadProductById',
  async (idOrSlug, { rejectWithValue }) => {
    try {
      return await fetchProductById(idOrSlug);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const initialState = {
  list: {
    items: [],
    pagination: { total: 0, page: 1, limit: 20, totalPages: 1 },
    status: 'idle', // idle | loading | succeeded | failed
    error: null,
  },
  current: {
    item: null,
    status: 'idle',
    error: null,
  },
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearCurrentProduct(state) {
      state.current = { item: null, status: 'idle', error: null };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadProducts.pending, (state) => {
        state.list.status = 'loading';
        state.list.error = null;
      })
      .addCase(loadProducts.fulfilled, (state, action) => {
        state.list.status = 'succeeded';
        state.list.items = action.payload.products;
        state.list.pagination = action.payload.pagination;
      })
      .addCase(loadProducts.rejected, (state, action) => {
        state.list.status = 'failed';
        state.list.error = action.payload || 'Failed to load products';
      })
      .addCase(loadProductById.pending, (state) => {
        state.current.status = 'loading';
        state.current.error = null;
      })
      .addCase(loadProductById.fulfilled, (state, action) => {
        state.current.status = 'succeeded';
        state.current.item = action.payload;
      })
      .addCase(loadProductById.rejected, (state, action) => {
        state.current.status = 'failed';
        state.current.error = action.payload || 'Product not found';
      });
  },
});

export const { clearCurrentProduct } = productsSlice.actions;
export default productsSlice.reducer;
