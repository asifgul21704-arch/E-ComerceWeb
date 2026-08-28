import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product } from '../../types';

interface ToastState {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error' | 'warning';
  visible: boolean;
}

interface UIState {
  isSidebarOpen: boolean; // desktop dark indigo sidebar
  isMobileDrawerOpen: boolean; // mobile navigation drawer
  isFilterDrawerOpen: boolean; // mobile filter drawer
  isQuickViewOpen: boolean;
  quickViewProduct: Product | null;
  isSearchOpen: boolean;
  activeNotificationCount: number;
  toast: ToastState | null;
}

const initialState: UIState = {
  isSidebarOpen: false,
  isMobileDrawerOpen: false,
  isFilterDrawerOpen: false,
  isQuickViewOpen: false,
  quickViewProduct: null,
  isSearchOpen: false,
  activeNotificationCount: 3,
  toast: null,
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.isSidebarOpen = action.payload;
    },
    toggleMobileDrawer: (state) => {
      state.isMobileDrawerOpen = !state.isMobileDrawerOpen;
    },
    setMobileDrawerOpen: (state, action: PayloadAction<boolean>) => {
      state.isMobileDrawerOpen = action.payload;
    },
    toggleFilterDrawer: (state) => {
      state.isFilterDrawerOpen = !state.isFilterDrawerOpen;
    },
    setFilterDrawerOpen: (state, action: PayloadAction<boolean>) => {
      state.isFilterDrawerOpen = action.payload;
    },
    openQuickView: (state, action: PayloadAction<Product>) => {
      state.quickViewProduct = action.payload;
      state.isQuickViewOpen = true;
    },
    closeQuickView: (state) => {
      state.isQuickViewOpen = false;
      state.quickViewProduct = null;
    },
    toggleSearchOverlay: (state) => {
      state.isSearchOpen = !state.isSearchOpen;
    },
    setSearchOverlayOpen: (state, action: PayloadAction<boolean>) => {
      state.isSearchOpen = action.payload;
    },
    showToast: (
      state,
      action: PayloadAction<{ message: string; type?: 'success' | 'info' | 'error' | 'warning' }>
    ) => {
      state.toast = {
        id: `toast-${Date.now()}`,
        message: action.payload.message,
        type: action.payload.type || 'success',
        visible: true,
      };
    },
    hideToast: (state) => {
      if (state.toast) {
        state.toast.visible = false;
      }
    },
  },
});

export const {
  toggleSidebar,
  setSidebarOpen,
  toggleMobileDrawer,
  setMobileDrawerOpen,
  toggleFilterDrawer,
  setFilterDrawerOpen,
  openQuickView,
  closeQuickView,
  toggleSearchOverlay,
  setSearchOverlayOpen,
  showToast,
  hideToast,
} = uiSlice.actions;

export default uiSlice.reducer;
