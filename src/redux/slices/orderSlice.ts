import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Order, OrderStatus } from '../../types';
import { INITIAL_ORDERS } from '../../data/mockData';

interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
}

const initialState: OrderState = {
  orders: INITIAL_ORDERS,
  currentOrder: INITIAL_ORDERS[0],
};

export const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    createOrder: (state, action: PayloadAction<Order>) => {
      state.orders.unshift(action.payload);
      state.currentOrder = action.payload;
    },
    setCurrentOrder: (state, action: PayloadAction<string>) => {
      const found = state.orders.find(o => o.id === action.payload || o.orderNumber === action.payload);
      if (found) {
        state.currentOrder = found;
      }
    },
    cancelOrder: (state, action: PayloadAction<string>) => {
      const order = state.orders.find(o => o.id === action.payload || o.orderNumber === action.payload);
      if (order && order.status !== 'Delivered') {
        order.status = 'Cancelled';
        order.trackingTimeline.push({
          status: 'Cancelled',
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
          completed: true,
          description: 'Order cancelled by customer',
        });
      }
    },
    updateOrderStatus: (
      state,
      action: PayloadAction<{ orderId: string; status: OrderStatus }>
    ) => {
      const order = state.orders.find(o => o.id === action.payload.orderId);
      if (order) {
        order.status = action.payload.status;
      }
    },
  },
});

export const { createOrder, setCurrentOrder, cancelOrder, updateOrderStatus } = orderSlice.actions;

export default orderSlice.reducer;
