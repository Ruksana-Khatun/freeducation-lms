import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-hot-toast";
import axiosInstance from "../Helper/axiosInstance";
import { isAuthenticated, clearAuthData, setAuthData } from "../Helper/authUtils";

const storedData = localStorage.getItem("data");

const initialState = {
  isLoggedIn: isAuthenticated(),
  data: storedData && storedData !== "undefined" ? JSON.parse(storedData) : {},
  role: localStorage.getItem("role") || "",
};
// function to handle signup
export const createAccount = createAsyncThunk("/auth/signup", async (data) => {
  // NOTE: path must start with `/` so it becomes `/api/v1/user/register`
  let res = axiosInstance.post("/user/register", data);

    await toast.promise(res, {
      loading: "Wait! Creating your account",
      success: (data) => {
        return data?.data?.message;
      },
      error: (error) => error?.response?.data?.message || "Failed to create account",
    });

  // getting response resolved here
  res = await res;
  return res.data;
});

export const sendSignupOtp = createAsyncThunk("auth/sendSignupOtp", async (signupDetails) => {
  const requestPromise = axiosInstance.post("/user/send-otp", signupDetails);
  await toast.promise(requestPromise, {
    loading: "Sending verification code...",
    success: (apiResponse) => apiResponse?.data?.message || "Verification code sent to your email",
    error: (apiError) => apiError?.response?.data?.message || "Failed to send verification code",
  });
  const apiResponse = await requestPromise;
  return apiResponse.data;
});

export const verifySignupOtp = createAsyncThunk("auth/verifySignupOtp", async (verificationPayload) => {
  const requestPromise = axiosInstance.post("/user/verify-otp", verificationPayload);
  await toast.promise(requestPromise, {
    loading: "Verifying code & creating account...",
    success: (apiResponse) => apiResponse?.data?.message || "Account created successfully!",
    error: (apiError) => apiError?.response?.data?.message || "Invalid or expired code",
  });
  const apiResponse = await requestPromise;
  return apiResponse.data;
});

export const sendLoginOtp = createAsyncThunk("auth/sendLoginOtp", async (emailPayload) => {
  const requestPromise = axiosInstance.post("/user/login-otp/send", emailPayload);
  await toast.promise(requestPromise, {
    loading: "Sending login code...",
    success: (apiResponse) => apiResponse?.data?.message || "Login code sent to your email",
    error: (apiError) => apiError?.response?.data?.message || "Failed to send login code",
  });
  const apiResponse = await requestPromise;
  return apiResponse.data;
});

export const verifyLoginOtp = createAsyncThunk("auth/verifyLoginOtp", async (loginOtpPayload) => {
  const requestPromise = axiosInstance.post("/user/login-otp/verify", loginOtpPayload);
  await toast.promise(requestPromise, {
    loading: "Verifying login code...",
    success: (apiResponse) => apiResponse?.data?.message || "Logged in successfully!",
    error: (apiError) => apiError?.response?.data?.message || "Invalid or expired code",
  });
  const apiResponse = await requestPromise;
  return apiResponse.data;
});

// function to handle login
export const login = createAsyncThunk("auth/login", async (data) => {
  let res = axiosInstance.post("/user/login", data);

    await toast.promise(res, {
      loading: "Loading...",
      success: (data) => {
        return data?.data?.message;
      },
      error: (error) => error?.response?.data?.message || "Failed to log in",
    });

  // getting response resolved here
  res = await res;
  return res.data;
});

// function to handle logout
export const logout = createAsyncThunk("auth/logout", async () => {
  let res = axiosInstance.get("/user/logout");

    await toast.promise(res, {
      loading: "Loading...",
      success: (data) => {
        return data?.data?.message;
      },
      error: (error) => error?.response?.data?.message || "Failed to log out",
    });

  // getting response resolved here
  res = await res;
  return res.data;
});

export const getUserData = createAsyncThunk("/user/details", async () => {
  try {
     // ✅ Debug start
    const res = await axiosInstance.get("/user/me");
     // ✅ Debug response
    return res?.data;
  } catch (error) {
     // ✅ Debug error
    toast.error(error?.response?.data?.message || error.message);
    throw error; // Re-throw the error so Redux can handle it properly
  }
});

// function to change user password
export const changePassword = createAsyncThunk(
  "/auth/changePassword",
  async (userPassword) => {
    let res = axiosInstance.post("/user/change-password", userPassword);

      await toast.promise(res, {
        loading: "Loading...",
        success: (data) => {
          return data?.data?.message;
        },
        error: (error) => error?.response?.data?.message || "Failed to change password",
      });

    // getting response resolved here
    res = await res;
    return res.data;
  }
);

// function to handle forget password
export const forgetPassword = createAsyncThunk(
  "auth/forgetPassword",
  async (email) => {
    let res = axiosInstance.post("/user/reset", { email });

      await toast.promise(res, {
        loading: "Loading...",
        success: (data) => {
          return data?.data?.message;
        },
        error: (error) => error?.response?.data?.message || "Failed to send verification email",
      });

    // getting response resolved here
    res = await res;
    return res.data;
  }
);

// function to update user profile
export const updateProfile = createAsyncThunk(
  "/user/update/profile",
  async (data) => {
    try {


      // Try using the /user/me endpoint with PUT method
      const response = await axiosInstance.put(`/user/me`, data[1]);
      toast.success(response?.data?.message || "Profile updated successfully");
      return response.data;
    } catch (error) {



      // If 404, try alternative endpoints
      if (error.response?.status === 404) {

        const alternativeEndpoints = [
          `/user/update`,
          `/user/profile`,
          `/user/profile/update`
        ];

        for (const endpoint of alternativeEndpoints) {
          try {

            const result = await axiosInstance.put(endpoint, data[1]);
            toast.success(result?.data?.message || "Profile updated successfully");
            return result.data;
          } catch {

            continue;
          }
        }

        // If all endpoints fail
        toast.error("Profile update failed. No valid endpoint found.");
        throw new Error("No valid profile update endpoint found");
      }

      toast.error(error?.response?.data?.message || error.message);
      throw error; // Re-throw the error so Redux can handle it properly
    }
  }
);

// function to reset the password
export const resetPassword = createAsyncThunk("/user/reset", async (data) => {
  let res = axiosInstance.post(`/user/reset/${data.resetToken}`, {
      password: data.password,
    });

    await toast.promise(res, {
      loading: "Resetting...",
      success: (data) => {
        return data?.data?.message;
      },
      error: (error) => error?.response?.data?.message || "Failed to reset password",
    });
  // getting response resolved here
  res = await res;
  return res.data;
});

// function to refresh user data and update role format
export const refreshUserData = createAsyncThunk("/user/refresh", async () => {
  try {

    const res = await axiosInstance.get("/user/me");

    return res?.data;
  } catch (error) {

    toast.error(error?.response?.data?.message || error.message);
    throw error;
  }
});

// function to manually fix role format
export const fixRoleInState = createAsyncThunk("/auth/fixRole", async (_, { getState }) => {
  const state = getState();
  const currentRole = state.auth.role;

  if (currentRole && currentRole !== currentRole.toUpperCase()) {

    // Update localStorage
    localStorage.setItem("role", currentRole.toUpperCase());
    return { role: currentRole.toUpperCase() };
  }
  return { role: currentRole };
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // for user registration
      // for user login
      .addCase(login.fulfilled, (state, action) => {
        setAuthData(action?.payload?.user, action?.payload?.token);
        state.isLoggedIn = true;
        state.data = action?.payload?.user;
        state.role = action?.payload?.user?.role?.toUpperCase() || "";
      })
      .addCase(verifyLoginOtp.fulfilled, (state, action) => {
        setAuthData(action?.payload?.user, action?.payload?.token);
        state.isLoggedIn = true;
        state.data = action?.payload?.user;
        state.role = action?.payload?.user?.role?.toUpperCase() || "";
      })
      .addCase(verifySignupOtp.fulfilled, (state, action) => {
        if (action?.payload?.user && action?.payload?.token) {
          setAuthData(action.payload.user, action.payload.token);
          state.isLoggedIn = true;
          state.data = action.payload.user;
          state.role = action.payload.user.role?.toUpperCase() || "";
        }
      })
      .addCase(login.rejected, (state) => {
        clearAuthData();
        state.isLoggedIn = false;
        state.data = {};
        state.role = "";
      })

      // for user logout
      .addCase(logout.fulfilled, (state) => {
        clearAuthData();
        state.isLoggedIn = false;
        state.data = {};
        state.role = "";
      })
      .addCase(logout.rejected, (state) => {
        // Even if logout fails, we should clear the local state
        clearAuthData();
        state.isLoggedIn = false;
        state.data = {};
        state.role = "";
      })
      // for user details
      .addCase(getUserData.fulfilled, (state, action) => {
        setAuthData(action?.payload?.user, localStorage.getItem("token"));
        state.isLoggedIn = true;
        state.data = action?.payload?.user;
        state.role = action?.payload?.user?.role?.toUpperCase() || "";
      })
      .addCase(getUserData.rejected, (state) => {
        // If getting user data fails, the user might not be authenticated
        clearAuthData();
        state.isLoggedIn = false;
        state.data = {};
        state.role = "";
      })
      // for user data refresh
      .addCase(refreshUserData.fulfilled, (state, action) => {
        setAuthData(action?.payload?.user, localStorage.getItem("token"));
        state.isLoggedIn = true;
        state.data = action?.payload?.user;
        state.role = action?.payload?.user?.role?.toUpperCase() || "";
      })
      .addCase(refreshUserData.rejected, (state) => {
        clearAuthData();
        state.isLoggedIn = false;
        state.data = {};
        state.role = "";
      })
      // for fixing role format
      .addCase(fixRoleInState.fulfilled, (state, action) => {
        if (action.payload.role) {
          state.role = action.payload.role;

        }
      });
  },
});

export default authSlice.reducer;
