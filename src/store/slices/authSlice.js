import { createSlice } from "@reduxjs/toolkit";

const storedToken = localStorage.getItem("access_token");
const storedRefreshToken = localStorage.getItem("refresh_token");
const storedUser = localStorage.getItem("user");

const initialState = {
  user: storedUser ? JSON.parse(storedUser) : null,
  isLoggedIn: !!storedToken,
  accessToken: storedToken,
  refreshToken: storedRefreshToken,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state, action) => {
      const { user, access_token, refresh_token } = action.payload;

      state.user = user;
      state.accessToken = access_token;
      state.refreshToken = refresh_token;
      state.isLoggedIn = true;
    },

    //  safer: replace full user
    setUser: (state, action) => {
      state.user = action.payload;
    },

    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isLoggedIn = false;

      //  clear browser storage (tokens, cached user, customer cart)
      ["access_token", "refresh_token", "user", "gold_cart"].forEach((key) => localStorage.removeItem(key));
    },
  },
});

export const { login, setUser, logout } = authSlice.actions;
export default authSlice.reducer;