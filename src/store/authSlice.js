import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  loginUserAction,
  logoutUserAction,
  registerUserAction
} from "@/app/login/actions.js";

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (credentials, { rejectWithValue }) => {
    const result = await loginUserAction(credentials);
    if (!result?.ok) {
      return rejectWithValue(result?.error || "Unable to log in. Please try again.");
    }
    return result.user;
  }
);

export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (details, { rejectWithValue }) => {
    const result = await registerUserAction(details);
    if (!result?.ok) {
      return rejectWithValue(result?.error || "Unable to create your account.");
    }
    return result;
  }
);

export const logoutUser = createAsyncThunk("auth/logoutUser", async () => {
  await logoutUserAction();
  return true;
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    status: "idle",
    error: null
  },
  reducers: {
    setUser(state, action) {
      state.user = action.payload ?? null;
      state.status = action.payload ? "authenticated" : "anonymous";
      state.error = null;
    },
    clearUser(state) {
      state.user = null;
      state.status = "anonymous";
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    const handlePending = (state) => {
      state.status = "loading";
      state.error = null;
    };

    const handleFulfilledAuth = (state, action) => {
      state.status = "authenticated";
      state.error = null;
      state.user = action.payload;
    };

    const handleRejectedAuth = (state, action) => {
      state.status = "error";
      state.error =
        action.payload || action.error?.message || "Something went wrong.";
    };

    builder
      .addCase(loginUser.pending, handlePending)
      .addCase(loginUser.fulfilled, handleFulfilledAuth)
      .addCase(loginUser.rejected, handleRejectedAuth)
      .addCase(registerUser.pending, handlePending)
      .addCase(registerUser.fulfilled, (state) => {
        state.user = null;
        state.status = "registered";
        state.error = null;
      })
      .addCase(registerUser.rejected, handleRejectedAuth)
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.status = "anonymous";
        state.error = null;
      });
  }
});

export const { setUser, clearUser, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
