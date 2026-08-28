import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product, WishlistItem } from '../../types';
import { PRODUCTS } from '../../data/mockData';

interface WishlistState {
  items: WishlistItem[];
}

const initialState: WishlistState = {
  items: [
    { product: PRODUCTS[0], addedAt: '2026-08-20' },
    { product: PRODUCTS[1], addedAt: '2026-08-22' },
  ],
};

export const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlist: (state, action: PayloadAction<Product>) => {
      const existsIndex = state.items.findIndex(item => item.product.id === action.payload.id);
      if (existsIndex >= 0) {
        state.items.splice(existsIndex, 1);
      } else {
        state.items.push({
          product: action.payload,
          addedAt: new Date().toISOString(),
        });
      }
    },
    addToWishlist: (state, action: PayloadAction<Product>) => {
      if (!state.items.some(item => item.product.id === action.payload.id)) {
        state.items.push({
          product: action.payload,
          addedAt: new Date().toISOString(),
        });
      }
    },
    removeFromWishlist: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.product.id !== action.payload);
    },
    clearWishlist: (state) => {
      state.items = [];
    },
  },
});

export const { toggleWishlist, addToWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions;

export default wishlistSlice.reducer;
