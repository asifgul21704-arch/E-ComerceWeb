import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem, Product } from '../../types';
import { PRODUCTS, VALID_COUPONS } from '../../data/mockData';

interface CartState {
  items: CartItem[];
  promoCode: string | null;
  discountPercent: number;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  taxAmount: number;
  total: number;
  shippingOption: 'standard' | 'express';
}

const calculateTotals = (state: CartState) => {
  const selectedItems = state.items.filter(item => item.selected);
  const subtotal = selectedItems.reduce((acc, item) => {
    const itemPrice = item.product.discountPrice ?? item.product.price;
    return acc + itemPrice * item.quantity;
  }, 0);

  state.subtotal = Number(subtotal.toFixed(2));
  state.discountAmount = Number(((state.subtotal * state.discountPercent) / 100).toFixed(2));
  
  // Shipping calculation: Free over $100 or standard $10, express $20
  if (state.subtotal === 0) {
    state.shippingCost = 0;
  } else if (state.shippingOption === 'express') {
    state.shippingCost = 15;
  } else {
    state.shippingCost = state.subtotal > 100 ? 0 : 9.99;
  }

  const taxableAmount = Math.max(0, state.subtotal - state.discountAmount);
  state.taxAmount = Number((taxableAmount * 0.08).toFixed(2)); // 8% tax
  state.total = Number((taxableAmount + state.shippingCost + state.taxAmount).toFixed(2));
};

const initialItems: CartItem[] = [
  {
    id: `${PRODUCTS[0].id}_M_Camel Tan`,
    product: PRODUCTS[0],
    selectedSize: 'M',
    selectedColor: { name: 'Camel Tan', hex: '#C19A6B' },
    quantity: 1,
    selected: true,
  },
  {
    id: `${PRODUCTS[2].id}_L_Pure White`,
    product: PRODUCTS[2],
    selectedSize: 'L',
    selectedColor: { name: 'Pure White', hex: '#FFFFFF' },
    quantity: 1,
    selected: true,
  },
];

const initialState: CartState = {
  items: initialItems,
  promoCode: null,
  discountPercent: 0,
  subtotal: 0,
  discountAmount: 0,
  shippingCost: 0,
  taxAmount: 0,
  total: 0,
  shippingOption: 'standard',
};

calculateTotals(initialState);

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (
      state,
      action: PayloadAction<{
        product: Product;
        selectedSize: string;
        selectedColor: { name: string; hex: string };
        quantity?: number;
      }>
    ) => {
      const { product, selectedSize, selectedColor, quantity = 1 } = action.payload;
      const itemId = `${product.id}_${selectedSize}_${selectedColor.name}`;
      
      const existingItem = state.items.find(item => item.id === itemId);
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        state.items.push({
          id: itemId,
          product,
          selectedSize,
          selectedColor,
          quantity,
          selected: true,
        });
      }
      calculateTotals(state);
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
      calculateTotals(state);
    },
    updateQuantity: (
      state,
      action: PayloadAction<{ id: string; quantity: number }>
    ) => {
      const item = state.items.find(i => i.id === action.payload.id);
      if (item) {
        item.quantity = Math.max(1, action.payload.quantity);
      }
      calculateTotals(state);
    },
    toggleItemSelection: (state, action: PayloadAction<string>) => {
      const item = state.items.find(i => i.id === action.payload);
      if (item) {
        item.selected = !item.selected;
      }
      calculateTotals(state);
    },
    selectAllItems: (state, action: PayloadAction<boolean>) => {
      state.items.forEach(item => {
        item.selected = action.payload;
      });
      calculateTotals(state);
    },
    setShippingOption: (state, action: PayloadAction<'standard' | 'express'>) => {
      state.shippingOption = action.payload;
      calculateTotals(state);
    },
    applyPromoCode: (state, action: PayloadAction<string>) => {
      const code = action.payload.toUpperCase().trim();
      if (VALID_COUPONS[code]) {
        state.promoCode = code;
        state.discountPercent = VALID_COUPONS[code];
      }
      calculateTotals(state);
    },
    removePromoCode: (state) => {
      state.promoCode = null;
      state.discountPercent = 0;
      calculateTotals(state);
    },
    clearCart: (state) => {
      state.items = [];
      state.promoCode = null;
      state.discountPercent = 0;
      calculateTotals(state);
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  toggleItemSelection,
  selectAllItems,
  setShippingOption,
  applyPromoCode,
  removePromoCode,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
