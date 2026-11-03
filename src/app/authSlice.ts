import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "../types/auth";

type AuthState = {
  user: User | null;
  accessToken: string | null;
};

const initialState: AuthState = { user: null, accessToken: null };

const authSlice = createSlice({
  name: "auth",
  initialState: initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{
        user: User;
        accessToken: string;
      }>,
    ) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
    },
    removeCredentials: (state) => {
      state.accessToken = null;
      state.user = null;
    },
    setUserDetail: (state, action: PayloadAction<{ user: User }>) => {
      state.user = action.payload.user;
    },
    setAccessToken: (state, action: PayloadAction<string>) => {
      state.accessToken = action.payload;
    },
  },
});

export const {
  setCredentials,
  removeCredentials,
  setUserDetail,
  setAccessToken,
} = authSlice.actions;
export default authSlice.reducer;
