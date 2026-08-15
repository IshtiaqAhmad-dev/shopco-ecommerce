import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  promoBarOpen: true,
  mobileNavOpen: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    dismissPromoBar: (state) => {
      state.promoBarOpen = false;
    },
    toggleMobileNav: (state) => {
      state.mobileNavOpen = !state.mobileNavOpen;
    },
    closeMobileNav: (state) => {
      state.mobileNavOpen = false;
    },
  },
});

export const { dismissPromoBar, toggleMobileNav, closeMobileNav } = uiSlice.actions;
export default uiSlice.reducer;
