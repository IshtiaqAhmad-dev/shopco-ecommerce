import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { createOrder, fetchMyOrders, fetchOrderById } from '../../api/orderApi';

export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async ({ shippingAddress, shippingOptionId, paymentMethod, couponCode }, { rejectWithValue }) => {
    try {
      return await createOrder({ shippingAddress, shippingOptionId, paymentMethod, couponCode });
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const loadMyOrders = createAsyncThunk('orders/loadMyOrders', async (_, { rejectWithValue }) => {
  try {
    return await fetchMyOrders();
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const loadOrderById = createAsyncThunk('orders/loadOrderById', async (id, { rejectWithValue }) => {
  try {
    return await fetchOrderById(id);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const initialState = {
  list: {
    items: [],
    status: 'idle', // idle | loading | succeeded | failed
    error: null,
  },
  current: {
    item: null,
    status: 'idle',
    error: null,
  },
  checkout: {
    status: 'idle', // idle | submitting | succeeded | failed
    error: null,
  },
};

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    resetCheckoutStatus(state) {
      state.checkout = { status: 'idle', error: null };
    },
    clearCurrentOrder(state) {
      state.current = { item: null, status: 'idle', error: null };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.checkout.status = 'submitting';
        state.checkout.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.checkout.status = 'succeeded';
        state.current.item = action.payload;
        state.current.status = 'succeeded';
        state.list.items = [action.payload, ...state.list.items];
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.checkout.status = 'failed';
        state.checkout.error = action.payload || 'Could not place order';
      })
      .addCase(loadMyOrders.pending, (state) => {
        state.list.status = 'loading';
        state.list.error = null;
      })
      .addCase(loadMyOrders.fulfilled, (state, action) => {
        state.list.status = 'succeeded';
        state.list.items = action.payload;
      })
      .addCase(loadMyOrders.rejected, (state, action) => {
        state.list.status = 'failed';
        state.list.error = action.payload || 'Failed to load orders';
      })
      .addCase(loadOrderById.pending, (state) => {
        state.current.status = 'loading';
        state.current.error = null;
      })
      .addCase(loadOrderById.fulfilled, (state, action) => {
        state.current.status = 'succeeded';
        state.current.item = action.payload;
      })
      .addCase(loadOrderById.rejected, (state, action) => {
        state.current.status = 'failed';
        state.current.error = action.payload || 'Order not found';
      });
  },
});

export const { resetCheckoutStatus, clearCurrentOrder } = orderSlice.actions;
export default orderSlice.reducer;