
import { configureStore, createSlice } from '@reduxjs/toolkit';

const appSlice = createSlice({
  name: 'app',

  initialState: {
    user: null,
    patients: [],
    bills: []
  },

  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
    },

    setPatients: (state, action) => {
      state.patients = action.payload;
    },

    setBills: (state, action) => {
      state.bills = action.payload;
    },

    logout: (state) => {
      state.user = null;
      state.patients = [];
      state.bills = [];
    }
  }
});

export const {
  setUser,
  setPatients,
  setBills,
  logout
} = appSlice.actions;

export const store = configureStore({
  reducer: {
    app: appSlice.reducer
  }
});
