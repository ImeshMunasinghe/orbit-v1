import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthState, AuthStatus, AuthUser, StoredSession } from './types';

const initialState: AuthState = {
  status: 'idle',
  user: null,
  accessToken: null,
  refreshToken: null,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthStatus(state, action: PayloadAction<AuthStatus>) {
      state.status = action.payload;
    },
    setSession(state, action: PayloadAction<StoredSession>) {
      state.status = 'authenticated';
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.error = null;
    },
    setAuthError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
    updateTokens(state, action: PayloadAction<{ accessToken: string; refreshToken: string }>) {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
    },
    updateUser(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
    },
    clearSession(state) {
      state.status = 'unauthenticated';
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.error = null;
    },
  },
});

export const {
  setAuthStatus,
  setSession,
  setAuthError,
  updateTokens,
  updateUser,
  clearSession,
} = authSlice.actions;

export default authSlice.reducer;
