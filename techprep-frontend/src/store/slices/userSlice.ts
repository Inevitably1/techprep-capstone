import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { userApi } from '../../services/userApi';

const initialState = {
  currentUser: null,
  isLoggedIn: false,
  loading: false,
};

// Async thunks
export const loginUser = createAsyncThunk(
  'user/login',
  async (loginData: any) => {
    const response = await userApi.login(loginData);
    return response.data;
  }
);

export const registerUser = createAsyncThunk(
  'user/register',
  async (registerData: any) => {
    const response = await userApi.register(registerData);
    return response.data;
  }
);

export const logoutUser = createAsyncThunk(
  'user/logout',
  async () => {
    const response = await userApi.logout();
    return response.data;
  }
);

export const getCurrentUser = createAsyncThunk(
  'user/getCurrentUser',
  async () => {
    const response = await userApi.getCurrentUser();
    return response.data;
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearUser: (state) => {
      state.currentUser = null;
      state.isLoggedIn = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.currentUser = action.payload;
        state.isLoggedIn = true;
      })
      .addCase(loginUser.rejected, (state) => {
        state.loading = false;
        state.currentUser = null;
        state.isLoggedIn = false;
      })
      // Register
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(registerUser.rejected, (state) => {
        state.loading = false;
      })
      // Logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.currentUser = null;
        state.isLoggedIn = false;
      })
      // Get current user
      .addCase(getCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.currentUser = action.payload;
        state.isLoggedIn = true;
      })
      .addCase(getCurrentUser.rejected, (state) => {
        state.loading = false;
        state.currentUser = null;
        state.isLoggedIn = false;
      });
  },
});

export const { clearUser } = userSlice.actions;
export default userSlice.reducer;
