import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Address, PaymentCard, UserRole } from '../../types';
import { INITIAL_ADDRESSES, INITIAL_CARDS } from '../../data/mockData';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  avatar: string;
  statusText: string;
  bio?: string;
  memberSince: string;
}

interface UserState {
  isAuthenticated: boolean;
  token: string | null;
  profile: UserProfile;
  addresses: Address[];
  paymentCards: PaymentCard[];
  selectedAddressId: string;
  selectedCardId: string;
}

const DEFAULT_GUEST_PROFILE: UserProfile = {
  id: 'guest',
  name: 'Guest Customer',
  email: '',
  role: 'customer',
  phone: '',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
  statusText: 'Guest Visitor',
  bio: '',
  memberSince: '2026',
};

const getStoredToken = (): string | null => {
  try {
    return localStorage.getItem('luxemart_auth_token');
  } catch {
    return null;
  }
};

const loadStoredProfile = (): UserProfile => {
  try {
    const saved = localStorage.getItem('luxemart_user_profile');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (err) {
    console.error('Error loading stored profile:', err);
  }
  return DEFAULT_GUEST_PROFILE;
};

const initialToken = getStoredToken();
const initialProfile = loadStoredProfile();
const initialIsAuth = Boolean(initialToken && initialProfile.email);

const initialState: UserState = {
  isAuthenticated: initialIsAuth,
  token: initialToken,
  profile: initialProfile,
  addresses: INITIAL_ADDRESSES,
  paymentCards: INITIAL_CARDS,
  selectedAddressId: INITIAL_ADDRESSES[0]?.id || '',
  selectedCardId: INITIAL_CARDS[0]?.id || '',
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setAuthSession: (
      state,
      action: PayloadAction<{ token: string; user: Partial<UserProfile> }>
    ) => {
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.profile = {
        ...DEFAULT_GUEST_PROFILE,
        ...state.profile,
        ...action.payload.user,
      } as UserProfile;

      try {
        localStorage.setItem('luxemart_auth_token', action.payload.token);
        localStorage.setItem('luxemart_user_profile', JSON.stringify(state.profile));
      } catch (err) {
        console.error(err);
      }
    },
    loginUser: (
      state,
      action: PayloadAction<{ email: string; name?: string; avatar?: string; role?: UserRole; token?: string }>
    ) => {
      state.isAuthenticated = true;
      state.profile.email = action.payload.email;
      if (action.payload.name) state.profile.name = action.payload.name;
      if (action.payload.avatar) state.profile.avatar = action.payload.avatar;
      if (action.payload.role) state.profile.role = action.payload.role;
      if (action.payload.token) {
        state.token = action.payload.token;
        try {
          localStorage.setItem('luxemart_auth_token', action.payload.token);
        } catch (err) {
          console.error(err);
        }
      }
      try {
        localStorage.setItem('luxemart_user_profile', JSON.stringify(state.profile));
      } catch (err) {
        console.error(err);
      }
    },
    logoutUser: (state) => {
      state.isAuthenticated = false;
      state.token = null;
      state.profile = DEFAULT_GUEST_PROFILE;
      try {
        localStorage.removeItem('luxemart_auth_token');
        localStorage.removeItem('luxemart_user_profile');
      } catch (err) {
        console.error(err);
      }
    },
    updateProfile: (state, action: PayloadAction<Partial<UserProfile>>) => {
      state.profile = { ...state.profile, ...action.payload };
      try {
        localStorage.setItem('luxemart_user_profile', JSON.stringify(state.profile));
      } catch (err) {
        console.error(err);
      }
    },
    setAddresses: (state, action: PayloadAction<Address[]>) => {
      state.addresses = action.payload;
      if (state.addresses.length > 0 && !state.selectedAddressId) {
        const def = state.addresses.find((a) => a.isDefault);
        state.selectedAddressId = def ? def.id : state.addresses[0].id;
      }
    },
    addAddress: (state, action: PayloadAction<Omit<Address, 'id'>>) => {
      const newAddress: Address = {
        ...action.payload,
        id: `addr-${Date.now()}`,
      };
      if (newAddress.isDefault) {
        state.addresses.forEach((a) => { a.isDefault = false; });
      }
      state.addresses.push(newAddress);
      state.selectedAddressId = newAddress.id;
    },
    updateAddress: (state, action: PayloadAction<Address>) => {
      const index = state.addresses.findIndex((a) => a.id === action.payload.id);
      if (index !== -1) {
        if (action.payload.isDefault) {
          state.addresses.forEach((a) => { a.isDefault = false; });
        }
        state.addresses[index] = action.payload;
      }
    },
    deleteAddress: (state, action: PayloadAction<string>) => {
      state.addresses = state.addresses.filter((a) => a.id !== action.payload);
      if (state.selectedAddressId === action.payload && state.addresses.length > 0) {
        state.selectedAddressId = state.addresses[0].id;
      }
    },
    setDefaultAddress: (state, action: PayloadAction<string>) => {
      state.addresses.forEach((a) => {
        a.isDefault = a.id === action.payload;
      });
      state.selectedAddressId = action.payload;
    },
    selectAddress: (state, action: PayloadAction<string>) => {
      state.selectedAddressId = action.payload;
    },
    addPaymentCard: (state, action: PayloadAction<Omit<PaymentCard, 'id'>>) => {
      const newCard: PaymentCard = {
        ...action.payload,
        id: `card-${Date.now()}`,
      };
      if (newCard.isDefault) {
        state.paymentCards.forEach((c) => { c.isDefault = false; });
      }
      state.paymentCards.push(newCard);
      state.selectedCardId = newCard.id;
    },
    deletePaymentCard: (state, action: PayloadAction<string>) => {
      state.paymentCards = state.paymentCards.filter((c) => c.id !== action.payload);
      if (state.selectedCardId === action.payload && state.paymentCards.length > 0) {
        state.selectedCardId = state.paymentCards[0].id;
      }
    },
    setDefaultPaymentCard: (state, action: PayloadAction<string>) => {
      state.paymentCards.forEach((c) => {
        c.isDefault = c.id === action.payload;
      });
      state.selectedCardId = action.payload;
    },
    selectPaymentCard: (state, action: PayloadAction<string>) => {
      state.selectedCardId = action.payload;
    },
  },
});

export const {
  setAuthSession,
  loginUser,
  logoutUser,
  updateProfile,
  setAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  selectAddress,
  addPaymentCard,
  deletePaymentCard,
  setDefaultPaymentCard,
  selectPaymentCard,
} = userSlice.actions;

export default userSlice.reducer;
